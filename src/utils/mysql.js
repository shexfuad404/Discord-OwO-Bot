/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const mysql = require('mysql');

let pool;
const hasMysqlConfig =
	process.env.MYSQL_HOST &&
	process.env.MYSQL_HOST !== 'localhost' &&
	process.env.MYSQL_USER &&
	process.env.MYSQL_USER !== 'user';

if (hasMysqlConfig) {
	try {
		const config = {
			host: process.env.MYSQL_HOST,
			user: process.env.MYSQL_USER,
			password: process.env.MYSQL_PASS,
			database: 'umu',
			supportBigNumbers: true,
			multipleStatements: true,
			charset: 'utf8mb4',
			connectionLimit: 10,
		};
		pool = mysql.createPool(config);
	} catch (err) {
		console.warn('[AI Studio] MySQL connection failed — using in-memory mock');
		pool = null;
	}
}

if (!pool) {
	const tempDb = require('./tempDb.js');
	console.warn('[UmU TempDB] MySQL not configured — using persistent temporary server store (.data/temp-db.json)');
	const mockQuery = (sql, variables, cb) => {
		if (typeof variables === 'function') {
			cb = variables;
			variables = undefined;
		}
		if (typeof cb === 'function') {
			try {
				const result = tempDb.executeSql(sql, variables);
				process.nextTick(() => cb(null, result));
			} catch (err) {
				console.error('[UmU TempDB] Query error:', err.message);
				process.nextTick(() => cb(err));
			}
		}
	};
	const mockConnection = {
		threadId: 0,
		query: mockQuery,
		beginTransaction: (cb) => typeof cb === 'function' && process.nextTick(() => cb(null)),
		commit: (cb) => typeof cb === 'function' && process.nextTick(() => cb(null)),
		rollback: (cb) => typeof cb === 'function' && process.nextTick(() => cb(null)),
		release: () => {},
	};
	pool = {
		mock: true,
		query: mockQuery,
		getConnection: (cb) =>
			typeof cb === 'function' && process.nextTick(() => cb(null, mockConnection)),
	};
}

exports.con = pool;
exports.mysql = mysql;
