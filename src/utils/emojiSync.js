/*
 * UmU Bot — Discord Application Emoji Sync & Safe Mapping Replacer
 * Uploads original emojis from cdn.discordapp.com to the user's own Discord
 * Bot Application Emojis (up to 2,000 emojis, works in all servers & DMs),
 * and safely rewrites matching <:name:ID> / <a:name:ID> tokens inside src/.
 */

const fs = require('fs');
const path = require('path');
const axios = require('axios');
const emojiExporter = require('./emojiExporter.js');

const SRC_DIR = path.resolve(__dirname, '..');
const DISCORD_API_BASE = 'https://discord.com/api/v10';
const EMOJI_TOKEN_RE = /^<(a?):([A-Za-z0-9_]{2,32}):([0-9]{15,22})>$/;
const EMOJI_ID_RE = /^[0-9]{15,22}$/;
const EMOJI_NAME_RE = /^[A-Za-z0-9_]{2,32}$/;

let cachedAppId = null;
let cachedAppEmojis = null;
let cachedAppEmojisAt = 0;
let nameToSourceId = null;

function hasValidBotToken() {
	return Boolean(process.env.BOT_TOKEN) && process.env.BOT_TOKEN !== 'BOT_TOKEN_GOES_HERE';
}

function getAuthHeaders() {
	return {
		Authorization: `Bot ${process.env.BOT_TOKEN}`,
		'Content-Type': 'application/json',
	};
}

function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildSafeEmojiName(item, allItems) {
	if (!nameToSourceId) {
		const counts = new Map();
		for (const entry of allItems) {
			const base = String(entry.name || 'emoji')
				.replace(/[^A-Za-z0-9_]/g, '_')
				.slice(0, 32)
				.toLowerCase();
			counts.set(base, (counts.get(base) || 0) + 1);
		}
		nameToSourceId = counts;
	}
	let base = String(item.name || 'emoji').replace(/[^A-Za-z0-9_]/g, '_');
	if (base.length < 2) base = `e_${base || 'x'}`;
	base = base.slice(0, 32);

	const dupeCount = nameToSourceId.get(base.toLowerCase()) || 1;
	if (dupeCount > 1) {
		const suffix = '_' + String(item.id).slice(-4);
		return base.slice(0, 32 - suffix.length) + suffix;
	}
	return base;
}

async function getApplicationId() {
	if (process.env.CLIENT_ID && EMOJI_ID_RE.test(process.env.CLIENT_ID.trim())) {
		return process.env.CLIENT_ID.trim();
	}
	if (cachedAppId) return cachedAppId;
	const { data } = await axios.get(`${DISCORD_API_BASE}/oauth2/applications/@me`, {
		headers: getAuthHeaders(),
		timeout: 15000,
	});
	if (!data?.id || !EMOJI_ID_RE.test(String(data.id))) {
		throw new Error('Could not resolve Discord Application ID');
	}
	cachedAppId = String(data.id);
	return cachedAppId;
}

async function listApplicationEmojis(appId, force = false) {
	const now = Date.now();
	if (!force && cachedAppEmojis && now - cachedAppEmojisAt < 30000) {
		return cachedAppEmojis;
	}
	const { data } = await axios.get(`${DISCORD_API_BASE}/applications/${appId}/emojis`, {
		headers: getAuthHeaders(),
		timeout: 15000,
	});
	const list = Array.isArray(data?.items) ? data.items : [];
	cachedAppEmojis = list;
	cachedAppEmojisAt = now;
	return list;
}

const MAX_EMOJI_BYTES = 245 * 1024; // stay safely under Discord's 262,144 byte cap

async function resizeToPngDataUri(rawBuffer) {
	const { createCanvas, loadImage } = require('@napi-rs/canvas');
	const img = await loadImage(rawBuffer);
	for (const size of [128, 96, 64]) {
		const scale = Math.min(1, size / Math.max(img.width || size, img.height || size));
		const w = Math.max(1, Math.round((img.width || size) * scale));
		const h = Math.max(1, Math.round((img.height || size) * scale));
		const canvas = createCanvas(w, h);
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, w, h);
		ctx.drawImage(img, 0, 0, w, h);
		const pngBuf = canvas.toBuffer('image/png');
		if (pngBuf.length <= MAX_EMOJI_BYTES) {
			return `data:image/png;base64,${pngBuf.toString('base64')}`;
		}
	}
	const fallback = createCanvas(48, 48);
	const fctx = fallback.getContext('2d');
	fctx.drawImage(img, 0, 0, 48, 48);
	return `data:image/png;base64,${fallback.toBuffer('image/png').toString('base64')}`;
}

async function downloadEmojiAsDataUri(item, forcePngResize = false) {
	if (!EMOJI_ID_RE.test(String(item.id))) {
		throw new Error('Invalid source emoji ID');
	}
	const ext = forcePngResize ? 'png' : item.animated ? 'gif' : 'png';
	const mime = forcePngResize ? 'image/png' : item.animated ? 'image/gif' : 'image/png';
	const safeUrl = `https://cdn.discordapp.com/emojis/${item.id}.${ext}`;
	const res = await axios.get(safeUrl, {
		responseType: 'arraybuffer',
		timeout: 15000,
		maxContentLength: 4 * 1024 * 1024,
	});
	const buf = Buffer.from(res.data);
	if (forcePngResize || buf.length > MAX_EMOJI_BYTES) {
		return await resizeToPngDataUri(buf);
	}
	return `data:${mime};base64,${buf.toString('base64')}`;
}

async function createApplicationEmoji(appId, name, dataUri) {
	const safeName = String(name)
		.replace(/[^A-Za-z0-9_]/g, '_')
		.slice(0, 32);
	if (!EMOJI_NAME_RE.test(safeName)) {
		throw new Error(`Invalid emoji name: ${name}`);
	}

	for (let attempt = 0; attempt < 4; attempt++) {
		try {
			const { data } = await axios.post(
				`${DISCORD_API_BASE}/applications/${appId}/emojis`,
				{ name: safeName, image: dataUri },
				{ headers: getAuthHeaders(), timeout: 25000 }
			);
			return data;
		} catch (err) {
			const status = err.response?.status;
			if (status === 429) {
				const retryAfter = Number(err.response?.data?.retry_after || 2);
				await sleep(Math.min(15000, Math.ceil(retryAfter * 1000) + 300));
				continue;
			}
			throw err;
		}
	}
	throw new Error(`Rate limited while uploading ${safeName}`);
}

function replaceEmojisInSource(idOrRawMap) {
	const safeReplacements = new Map();
	for (const [oldRaw, newRaw] of Object.entries(idOrRawMap || {})) {
		if (typeof oldRaw !== 'string' || typeof newRaw !== 'string') continue;
		const oldTrim = oldRaw.trim();
		const newTrim = newRaw.trim();
		if (!EMOJI_TOKEN_RE.test(oldTrim) || !EMOJI_TOKEN_RE.test(newTrim)) continue;
		if (oldTrim === newTrim) continue;
		safeReplacements.set(oldTrim, newTrim);
	}

	if (safeReplacements.size === 0) {
		return { updatedFiles: 0, replacedTokens: 0, mappedCount: 0 };
	}

	let updatedFiles = 0;
	let replacedTokens = 0;

	const walk = (dir) => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const resolved = path.resolve(dir, entry.name);
			if (!resolved.startsWith(SRC_DIR + path.sep)) continue;
			if (entry.isDirectory()) {
				walk(resolved);
			} else if (/\.(js|json)$/.test(entry.name)) {
				let content;
				try {
					content = fs.readFileSync(resolved, 'utf8');
				} catch {
					continue;
				}
				let next = content;
				let fileChanges = 0;
				for (const [oldToken, newToken] of safeReplacements.entries()) {
					if (next.includes(oldToken)) {
						const parts = next.split(oldToken);
						fileChanges += parts.length - 1;
						next = parts.join(newToken);
					}
				}
				if (fileChanges > 0 && next !== content) {
					fs.writeFileSync(resolved, next, 'utf8');
					updatedFiles += 1;
					replacedTokens += fileChanges;
				}
			}
		}
	};

	walk(SRC_DIR);
	if (replacedTokens > 0 && typeof emojiExporter.clearCache === 'function') {
		emojiExporter.clearCache();
	}
	return { updatedFiles, replacedTokens, mappedCount: safeReplacements.size };
}

async function syncBatch({ category = 'all', offset = 0, batchSize = 12, itemsSnapshot = null } = {}) {
	if (!hasValidBotToken()) {
		return { ok: false, error: 'BOT_TOKEN is not configured on the server.' };
	}

	const data = emojiExporter.scanEmojis();
	const allItems = data.items;
	const filtered = Array.isArray(itemsSnapshot) && itemsSnapshot.length > 0
		? itemsSnapshot
		: allItems.filter((item) => !category || category === 'all' || item.category === category);

	const total = filtered.length;
	if (total === 0) {
		return { ok: false, error: 'No emojis matched the selected category.' };
	}

	const start = Math.max(0, Math.min(Number(offset) || 0, total));
	const size = Math.max(1, Math.min(Number(batchSize) || 12, 25));
	const slice = filtered.slice(start, start + size);

	const appId = await getApplicationId();
	const existing = await listApplicationEmojis(appId, start === 0);
	const existingByName = new Map();
	const existingIds = new Set();
	for (const e of existing) {
		existingByName.set(String(e.name).toLowerCase(), e);
		existingIds.add(String(e.id));
	}

	const replacements = {};
	const results = { uploaded: 0, reused: 0, skipped: 0, failed: 0, errors: [] };

	for (const item of slice) {
		// Already belongs to this application
		if (existingIds.has(String(item.id))) {
			results.skipped += 1;
			continue;
		}
		const safeName = buildSafeEmojiName(item, allItems);
		try {
			let remote = existingByName.get(safeName.toLowerCase());
			if (!remote) {
				let dataUri = await downloadEmojiAsDataUri(item);
				try {
					remote = await createApplicationEmoji(appId, safeName, dataUri);
				} catch (uploadErr) {
					const uploadMsg = String(uploadErr.response?.data?.message || '');
					if (uploadErr.response?.status === 400 && /resize|size|262144/i.test(uploadMsg)) {
						dataUri = await downloadEmojiAsDataUri(item, true);
						remote = await createApplicationEmoji(appId, safeName, dataUri);
					} else {
						throw uploadErr;
					}
				}
				existing.push(remote);
				existingByName.set(String(remote.name).toLowerCase(), remote);
				existingIds.add(String(remote.id));
				results.uploaded += 1;
				await sleep(300);
			} else {
				results.reused += 1;
			}
			const prefix = remote.animated ? 'a' : '';
			const newToken = `<${prefix}:${remote.name}:${remote.id}>`;
			if (EMOJI_TOKEN_RE.test(newToken) && newToken !== item.raw) {
				replacements[item.raw] = newToken;
			}
		} catch (err) {
			results.failed += 1;
			const status = err.response?.status;
			const msg = err.response?.data?.message || err.message;
			if (results.errors.length < 10) {
				results.errors.push(`${item.name} (${status || 'err'}): ${msg}`);
			}
		}
	}

	const patchStats = replaceEmojisInSource(replacements);
	const nextOffset = start + slice.length;
	return {
		ok: true,
		appId,
		category,
		total,
		offset: start,
		nextOffset,
		done: nextOffset >= total,
		appEmojiCount: existing.length,
		processed: slice.length,
		...results,
		...patchStats,
	};
}

async function syncCategoryToApplication({ category = 'core_config', limit = 1500 } = {}) {
	return await syncBatch({ category, offset: 0, batchSize: Math.min(25, Number(limit) || 25) });
}

function getSyncStatus() {
	const data = emojiExporter.scanEmojis();
	return {
		botTokenConfigured: hasValidBotToken(),
		totalEmojis: data.total,
		categories: data.categories,
		maxAppEmojis: 2000,
		note: 'Uploads emojis in safe batches to your Discord Bot Application Emojis and rewrites IDs inside src/.',
	};
}

module.exports = {
	hasValidBotToken,
	getSyncStatus,
	syncBatch,
	syncCategoryToApplication,
	replaceEmojisInSource,
};
