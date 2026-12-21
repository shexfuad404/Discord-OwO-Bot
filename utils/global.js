/*
 * OwO Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */
const hasRedisConfig = process.env.REDIS_HOST && process.env.REDIS_HOST !== 'localhost';
const pub = hasRedisConfig
	? require('redis').createClient({
			host: process.env.REDIS_HOST,
			password: process.env.REDIS_PASS,
		})
	: { publish: () => {} };

exports.resetBot = async function () {
	pub.publish('endProcess', true);
};
