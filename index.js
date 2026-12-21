/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */
require('dotenv').config();
if (!process.env.BOT_TOKEN) {
	require('dotenv').config({ path: './secret/env' });
}

const cluster = require('cluster');
const express = require('express');

const config = require('./src/data/config.json');
const r2Storage = require('./src/utils/r2Storage.js');

const hasBotToken =
	Boolean(process.env.BOT_TOKEN) && process.env.BOT_TOKEN !== 'BOT_TOKEN_GOES_HERE';

let botState = hasBotToken ? 'starting' : 'standby_no_token';

if (cluster.isMaster) {
	const app = express();
	const port = Number(process.env.PORT) || 3000;
	const host = '0.0.0.0';

	// Minimal keep-alive endpoints only (no web dashboard)
	app.get('/', (_req, res) => {
		res.type('text/plain; charset=utf-8').send('UmU Bot is running.');
	});

	app.get('/health', (_req, res) => {
		res.json({
			status: 'ok',
			bot: botState,
			prefix: config.prefix,
			uptimeSeconds: Math.floor(process.uptime()),
		});
	});

	// Image serving route for local fallback when Cloudflare R2 env vars are unset
	app.get('/api/images/*', async (req, res) => {
		const rawKey = req.params[0] || '';
		try {
			const obj = await r2Storage.getObject(rawKey);
			if (!obj) {
				return res.status(404).json({ error: 'Image not found' });
			}
			res.setHeader('Content-Type', obj.contentType || 'image/png');
			res.setHeader('X-Content-Type-Options', 'nosniff');
			res.send(obj.buffer);
		} catch {
			res.status(400).json({ error: 'Invalid image key' });
		}
	});

	app.listen(port, host, () => {
		console.log(`UmU Bot keep-alive server listening on http://${host}:${port}`);
	});
}

if (!hasBotToken) {
	console.warn('No valid BOT_TOKEN found. Set BOT_TOKEN to connect UmU Bot to Discord.');
} else {
	const debug = config.debug;
	if (!debug) require('dd-trace').init();

	const rateLimitUtil = require('./utils/rateLimitUtil.js');
	const request = require('./utils/request.js');
	const Sharder = require('eris-sharder').Master;
	let result, shards, firstShardID, lastShardID;
	let clusters = 60;

	(async () => {
		try {
			if (!debug && cluster.isMaster) {
				result = await request.fetchInit();
				shards = parseInt(result['shards']);
				firstShardID = parseInt(result['firstShardID']);
				lastShardID = parseInt(result['lastShardID']);
			}
			if (debug) {
				shards = 1;
				firstShardID = 0;
				lastShardID = 0;
				clusters = 1;
			}

			console.log(
				`[UmU Bot] Starting shards ${firstShardID}~${lastShardID} of ${shards} total`
			);

			const sharder = new Sharder('Bot ' + process.env.BOT_TOKEN, config.sharder.path, {
				name: config.sharder.name,
				clientOptions: config.eris.clientOptions,
				debug: true,
				shards,
				clusters,
				firstShardID,
				lastShardID,
			});

			botState = 'running';

			if (cluster.isMaster) {
				rateLimitUtil.init(sharder.bucket, debug);
			}
		} catch (e) {
			botState = 'error';
			console.error('[UmU Bot] Failed to start eris sharder');
			console.error(e);
		}
	})();
}
