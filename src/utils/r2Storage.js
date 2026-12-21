/*
 * UmU Bot for Discord — Cloudflare R2 Storage Adapter
 * Uses S3-compatible @aws-sdk/client-s3 when R2 env vars are configured,
 * and falls back to an in-memory Map for local preview/development.
 */

const {
	S3Client,
	PutObjectCommand,
	GetObjectCommand,
	DeleteObjectCommand,
	ListObjectsV2Command,
	HeadBucketCommand,
} = require('@aws-sdk/client-s3');

const ALLOWED_CONTENT_TYPES = new Set([
	'image/png',
	'image/jpeg',
	'image/gif',
	'image/webp',
	'application/json',
	'text/plain',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MEMORY_OBJECTS = 100;

const accountId = process.env.R2_ACCOUNT_ID || '';
const accessKeyId = process.env.R2_ACCESS_KEY_ID || '';
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '';
const bucketName = process.env.R2_BUCKET_NAME || '';
const publicUrlBase = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '');
const endpoint =
	process.env.R2_ENDPOINT || (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');

const configured = Boolean(endpoint && accessKeyId && secretAccessKey && bucketName);

let client = null;
if (configured) {
	client = new S3Client({
		region: 'auto',
		endpoint,
		credentials: {
			accessKeyId,
			secretAccessKey,
		},
	});
}

// In-memory fallback store when R2 env vars are not set yet
const memoryStore = new Map();

function validateKey(rawKey) {
	if (typeof rawKey !== 'string') {
		throw new Error('Object key must be a string');
	}
	const key = rawKey.trim();
	if (!key || key.length > 512) {
		throw new Error('Invalid object key length');
	}
	if (key.startsWith('/') || key.includes('..') || key.includes('\\') || key.includes('\0')) {
		throw new Error('Invalid object key path');
	}
	if (!/^[a-zA-Z0-9._/-]+$/.test(key)) {
		throw new Error('Object key contains disallowed characters');
	}
	return key;
}

function validatePublicBaseUrl(url) {
	if (!url) return '';
	try {
		const parsed = new URL(url);
		if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
		return parsed.toString().replace(/\/+$/, '');
	} catch {
		return '';
	}
}

const safePublicBase = validatePublicBaseUrl(publicUrlBase);

function getPublicUrl(key) {
	const cleanKey = validateKey(key);
	if (configured && safePublicBase) {
		return `${safePublicBase}/${cleanKey}`;
	}
	return `/api/images/${cleanKey}`;
}

function isConfigured() {
	return configured;
}

async function uploadBuffer(rawKey, buffer, contentType = 'image/png') {
	const key = validateKey(rawKey);
	if (!Buffer.isBuffer(buffer)) {
		throw new Error('Payload must be a Buffer');
	}
	if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
		throw new Error('File size exceeds allowed limit');
	}
	const safeType = ALLOWED_CONTENT_TYPES.has(contentType)
		? contentType
		: 'application/octet-stream';

	if (configured && client) {
		await client.send(
			new PutObjectCommand({
				Bucket: bucketName,
				Key: key,
				Body: buffer,
				ContentType: safeType,
			})
		);
		return {
			key,
			url: getPublicUrl(key),
			storage: 'r2',
			bytes: buffer.length,
			contentType: safeType,
		};
	}

	// Evict oldest entry when memory cap is reached
	if (memoryStore.size >= MAX_MEMORY_OBJECTS && !memoryStore.has(key)) {
		const oldestKey = memoryStore.keys().next().value;
		if (oldestKey !== undefined) memoryStore.delete(oldestKey);
	}
	memoryStore.set(key, {
		buffer,
		contentType: safeType,
		size: buffer.length,
		lastModified: new Date().toISOString(),
	});

	return {
		key,
		url: getPublicUrl(key),
		storage: 'memory',
		bytes: buffer.length,
		contentType: safeType,
	};
}

async function getObject(rawKey) {
	const key = validateKey(rawKey);

	if (configured && client) {
		const res = await client.send(
			new GetObjectCommand({
				Bucket: bucketName,
				Key: key,
			})
		);
		const chunks = [];
		for await (const chunk of res.Body) {
			chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
		}
		const contentType = ALLOWED_CONTENT_TYPES.has(res.ContentType)
			? res.ContentType
			: 'application/octet-stream';
		return {
			key,
			buffer: Buffer.concat(chunks),
			contentType,
			storage: 'r2',
		};
	}

	const item = memoryStore.get(key);
	if (!item) return null;
	return {
		key,
		buffer: item.buffer,
		contentType: item.contentType,
		storage: 'memory',
	};
}

async function deleteObject(rawKey) {
	const key = validateKey(rawKey);

	if (configured && client) {
		await client.send(
			new DeleteObjectCommand({
				Bucket: bucketName,
				Key: key,
			})
		);
		return { deleted: true, key, storage: 'r2' };
	}

	const deleted = memoryStore.delete(key);
	return { deleted, key, storage: 'memory' };
}

async function listObjects(prefix = '', maxKeys = 50) {
	const cleanPrefix = prefix ? validateKey(prefix) : '';
	const limit = Math.max(1, Math.min(Number(maxKeys) || 50, 200));

	if (configured && client) {
		const res = await client.send(
			new ListObjectsV2Command({
				Bucket: bucketName,
				Prefix: cleanPrefix || undefined,
				MaxKeys: limit,
			})
		);
		const items = (res.Contents || []).map((obj) => ({
			key: obj.Key,
			size: obj.Size || 0,
			lastModified: obj.LastModified ? obj.LastModified.toISOString() : null,
			url: getPublicUrl(obj.Key),
		}));
		return { storage: 'r2', bucket: bucketName, count: items.length, items };
	}

	const items = [];
	for (const [key, item] of memoryStore.entries()) {
		if (!cleanPrefix || key.startsWith(cleanPrefix)) {
			items.push({
				key,
				size: item.size,
				lastModified: item.lastModified,
				url: getPublicUrl(key),
			});
		}
	}
	items.sort((a, b) => (b.lastModified || '').localeCompare(a.lastModified || ''));
	const sliced = items.slice(0, limit);
	return { storage: 'memory', bucket: null, count: sliced.length, items: sliced };
}

async function testConnection() {
	if (!configured || !client) {
		return { ok: false, storage: 'memory', reason: 'R2 credentials not configured' };
	}
	try {
		await client.send(new HeadBucketCommand({ Bucket: bucketName }));
		return { ok: true, storage: 'r2', bucket: bucketName };
	} catch (err) {
		return { ok: false, storage: 'r2', reason: err.name || 'Connection failed' };
	}
}

function getStatus() {
	return {
		mode: configured ? 'r2' : 'memory_fallback',
		configured,
		bucket: configured ? bucketName : null,
		publicUrlConfigured: Boolean(configured && safePublicBase),
		cachedObjects: configured ? null : memoryStore.size,
		requiredEnvVars: [
			'R2_ACCOUNT_ID',
			'R2_ACCESS_KEY_ID',
			'R2_SECRET_ACCESS_KEY',
			'R2_BUCKET_NAME',
		],
	};
}

module.exports = {
	isConfigured,
	validateKey,
	getPublicUrl,
	uploadBuffer,
	getObject,
	deleteObject,
	listObjects,
	testConnection,
	getStatus,
};
