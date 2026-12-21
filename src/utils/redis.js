const EventEmitter = require('events');

const hasRedisConfig = process.env.REDIS_HOST && process.env.REDIS_HOST !== 'localhost';
let client;

if (hasRedisConfig) {
	const redis = require('redis');
	client = redis.createClient({
		host: process.env.REDIS_HOST,
		password: process.env.REDIS_PASS,
	});
} else {
	const fs = require('fs');
	const path = require('path');
	const DATA_DIR = path.resolve(__dirname, '../../.data');
	const REDIS_FILE = path.join(DATA_DIR, 'temp-redis.json');
	const REDIS_TMP = path.join(DATA_DIR, 'temp-redis.json.tmp');

	console.warn('[UmU TempDB] Redis not configured — using persistent temporary server store (.data/temp-redis.json)');
	const store = new Map();
	const hashes = new Map();
	const zsets = new Map();
	const sets = new Map();

	const loadRedis = () => {
		try {
			if (!fs.existsSync(REDIS_FILE)) return;
			const parsed = JSON.parse(fs.readFileSync(REDIS_FILE, 'utf8'));
			if (parsed?.store) {
				for (const [k, v] of Object.entries(parsed.store)) store.set(k, v);
			}
			if (parsed?.hashes) {
				for (const [k, obj] of Object.entries(parsed.hashes)) {
					hashes.set(k, new Map(Object.entries(obj || {})));
				}
			}
			if (parsed?.zsets) {
				for (const [k, obj] of Object.entries(parsed.zsets)) {
					const m = new Map();
					for (const [member, score] of Object.entries(obj || {})) {
						m.set(member, Number(score) || 0);
					}
					zsets.set(k, m);
				}
			}
		} catch (err) {
			console.warn('[UmU TempDB] Could not load temp-redis.json:', err.message);
		}
	};

	let saveTimer = null;
	const scheduleSave = () => {
		if (saveTimer) return;
		saveTimer = setTimeout(() => {
			saveTimer = null;
			try {
				if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
				const data = {
					store: Object.fromEntries(store.entries()),
					hashes: Object.fromEntries(
						Array.from(hashes.entries()).map(([k, m]) => [k, Object.fromEntries(m.entries())])
					),
					zsets: Object.fromEntries(
						Array.from(zsets.entries()).map(([k, m]) => [k, Object.fromEntries(m.entries())])
					),
				};
				fs.writeFileSync(REDIS_TMP, JSON.stringify(data), 'utf8');
				fs.renameSync(REDIS_TMP, REDIS_FILE);
			} catch (err) {
				console.error('[UmU TempDB] Failed to save temp-redis.json:', err.message);
			}
		}, 100);
		if (typeof saveTimer.unref === 'function') saveTimer.unref();
	};

	loadRedis();

	const getHash = (k) => {
		if (!hashes.has(k)) hashes.set(k, new Map());
		return hashes.get(k);
	};
	const getZset = (k) => {
		if (!zsets.has(k)) zsets.set(k, new Map());
		return zsets.get(k);
	};
	const getSet = (k) => {
		if (!sets.has(k)) sets.set(k, new Set());
		return sets.get(k);
	};
	const reply = (cb, val) => {
		if (typeof cb === 'function') process.nextTick(() => cb(null, val));
	};

	const mockClient = new EventEmitter();
	mockClient.mock = true;
	mockClient.incrby = (key, value, cb) => {
		const next = (Number(store.get(key)) || 0) + Number(value);
		store.set(key, next);
		scheduleSave();
		reply(cb, next);
	};
	mockClient.hgetall = (key, cb) => {
		const h = hashes.get(key);
		if (!h || h.size === 0) return reply(cb, null);
		reply(cb, Object.fromEntries(h.entries()));
	};
	mockClient.hget = (table, key, cb) => {
		const h = hashes.get(table);
		reply(cb, h && h.has(key) ? h.get(key) : null);
	};
	mockClient.hset = (table, key, val, cb) => {
		getHash(table).set(key, String(val));
		scheduleSave();
		reply(cb, 1);
	};
	mockClient.hdel = (table, key, cb) => {
		const deleted = getHash(table).delete(key) ? 1 : 0;
		if (deleted) scheduleSave();
		reply(cb, deleted);
	};
	mockClient.hmget = (key, fields, cb) => {
		const h = hashes.get(key);
		const list = Array.isArray(fields) ? fields : [fields];
		reply(
			cb,
			list.map((f) => (h && h.has(f) ? h.get(f) : null))
		);
	};
	mockClient.hmset = (key, obj, cb) => {
		const h = getHash(key);
		if (obj && typeof obj === 'object') {
			for (const [f, v] of Object.entries(obj)) h.set(f, String(v));
			scheduleSave();
		}
		reply(cb, 'OK');
	};
	mockClient.hincrby = (table, key, val, cb) => {
		const h = getHash(table);
		const next = (Number(h.get(key)) || 0) + Number(val);
		h.set(key, String(next));
		scheduleSave();
		reply(cb, next);
	};
	mockClient.zincrby = (table, val, key, cb) => {
		const z = getZset(table);
		const next = (Number(z.get(key)) || 0) + Number(val);
		z.set(key, next);
		scheduleSave();
		reply(cb, String(next));
	};
	mockClient.zrevrange = (table, min, max, withScores, cb) => {
		const callback = typeof withScores === 'function' ? withScores : cb;
		const includeScores = withScores === 'WITHSCORES';
		const z = getZset(table);
		const sorted = Array.from(z.entries()).sort((a, b) => b[1] - a[1]);
		const end = max === -1 ? sorted.length : max + 1;
		const slice = sorted.slice(min, end);
		const out = [];
		for (const [member, score] of slice) {
			out.push(member);
			if (includeScores) out.push(String(score));
		}
		reply(callback, out);
	};
	mockClient.zscore = (table, id, cb) => {
		const z = getZset(table);
		reply(cb, z.has(id) ? String(z.get(id)) : null);
	};
	mockClient.zrevrank = (table, id, cb) => {
		const z = getZset(table);
		const sorted = Array.from(z.entries()).sort((a, b) => b[1] - a[1]);
		const idx = sorted.findIndex(([m]) => m === id);
		reply(cb, idx >= 0 ? idx : null);
	};
	mockClient.zrem = (table, key, cb) => {
		const deleted = getZset(table).delete(key) ? 1 : 0;
		if (deleted) scheduleSave();
		reply(cb, deleted);
	};
	mockClient.sadd = (table, value, cb) => {
		const s = getSet(table);
		const existed = s.has(value);
		s.add(value);
		reply(cb, existed ? 0 : 1);
	};
	mockClient.del = (table, cb) => {
		let count = 0;
		if (store.delete(table)) count++;
		if (hashes.delete(table)) count++;
		if (zsets.delete(table)) count++;
		if (sets.delete(table)) count++;
		if (count > 0) scheduleSave();
		reply(cb, count);
	};
	mockClient.expire = (_key, _timer, cb) => {
		reply(cb, 1);
	};
	mockClient.publish = (_channel, _message, cb) => {
		reply(cb, 0);
	};
	mockClient.subscribe = () => {};
	client = mockClient;
}

exports.incr = function (key, value = 1) {
	return new Promise(function (res, rej) {
		client.incrby(key, value, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.hgetall = function (key) {
	return new Promise(function (res, rej) {
		client.hgetall(key, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hget = function (table, key) {
	return new Promise(function (res, rej) {
		client.hget(table, key, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hset = function (table, key, val = 1) {
	return new Promise(function (res, rej) {
		client.hset(table, key, val, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hdel = function (table, key) {
	return new Promise(function (res, rej) {
		client.hdel(table, key, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hmget = function (key, field) {
	return new Promise(function (res, rej) {
		client.hmget(key, field, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hmset = function (key, val) {
	return new Promise(function (res, rej) {
		client.hmset(key, val, function (err, val) {
			if (err) rej(err);
			else res(val);
		});
	});
};

exports.hincrby = function (table, key, val = 1) {
	return new Promise(function (res, rej) {
		client.hincrby(table, key, val, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.incr = function (table, key, val = 1) {
	return new Promise(function (res, rej) {
		client.zincrby(table, val, key, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.getTop = function (table, count = 5) {
	return new Promise(function (res, rej) {
		client.zrevrange(table, 0, count - 1, 'WITHSCORES', function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.getRange = function (table, min, max) {
	return new Promise(function (res, rej) {
		client.zrevrange(table, min, max, 'WITHSCORES', function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.zscore = function (table, id) {
	return new Promise(function (res, rej) {
		client.zscore(table, id, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.getXP = function (table, id) {
	return new Promise(function (res, rej) {
		client.zscore(table, id, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.getRank = function (table, id) {
	return new Promise(function (res, rej) {
		client.zrevrank(table, id, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.sadd = function (table, value) {
	return new Promise(function (res, rej) {
		client.sadd(table, value, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.del = function (table) {
	return new Promise(function (res, rej) {
		client.del(table, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.expire = function (key, timer = 259200) {
	// 3 days
	return new Promise(function (res, rej) {
		client.expire(key, timer, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

exports.zrem = function (table, key) {
	return new Promise(function (res, rej) {
		client.zrem(table, key, function (err, reply) {
			if (err) rej(err);
			else res(reply);
		});
	});
};

client.on('connect', function () {
	//console.log('Redis connected');
});

client.on('error', function (err) {
	console.error('Redis error on ' + new Date().toLocaleString());
	console.error(err);
});
exports.client = client;
