/*
 * UmU Bot for Discord
 * Temporary server-side persistent JSON database for testing when MySQL is not configured.
 * Stores all economy, user, profile, gambling, and inventory data in .data/temp-db.json
 * so every command shares a single source of truth and data survives server restarts.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../.data');
const DB_FILE = path.join(DATA_DIR, 'temp-db.json');
const TMP_FILE = path.join(DATA_DIR, 'temp-db.json.tmp');
const STARTER_BALANCE = 10000;

const SEED_ANIMALS = [
	// common
	{ name: '🐝', rank: 'common', hp: 3, att: 2, pr: 1, wp: 1, mag: 1, mr: 1, description: 'A busy little honeybee.', alt: 'bee,honeybee' },
	{ name: '🐛', rank: 'common', hp: 2, att: 1, pr: 1, wp: 1, mag: 1, mr: 1, description: 'A cute little bug.', alt: 'bug,caterpillar' },
	{ name: '🐌', rank: 'common', hp: 4, att: 1, pr: 3, wp: 1, mag: 1, mr: 2, description: 'Slow and steady.', alt: 'snail' },
	{ name: '🪲', rank: 'common', hp: 3, att: 2, pr: 2, wp: 1, mag: 1, mr: 2, description: 'A tiny armored beetle.', alt: 'beetle' },
	{ name: '🦋', rank: 'common', hp: 2, att: 1, pr: 1, wp: 2, mag: 2, mr: 2, description: 'A colorful butterfly.', alt: 'butterfly' },
	// uncommon
	{ name: '🐥', rank: 'uncommon', hp: 4, att: 2, pr: 1, wp: 2, mag: 1, mr: 2, description: 'A fluffy baby chick.', alt: 'chick,baby_chick' },
	{ name: '🐁', rank: 'uncommon', hp: 3, att: 2, pr: 1, wp: 2, mag: 1, mr: 1, description: 'A sneaky little mouse.', alt: 'mouse,rat' },
	{ name: '🐓', rank: 'uncommon', hp: 5, att: 3, pr: 2, wp: 1, mag: 1, mr: 1, description: 'Early riser rooster.', alt: 'rooster,chicken' },
	{ name: '🐇', rank: 'uncommon', hp: 4, att: 2, pr: 1, wp: 3, mag: 1, mr: 2, description: 'Quick hopping rabbit.', alt: 'rabbit,bunny' },
	{ name: '🐿️', rank: 'uncommon', hp: 4, att: 3, pr: 1, wp: 2, mag: 1, mr: 2, description: 'A lively chipmunk.', alt: 'chipmunk,squirrel' },
	// rare
	{ name: '🐑', rank: 'rare', hp: 7, att: 3, pr: 3, wp: 2, mag: 1, mr: 3, description: 'Soft and woolly sheep.', alt: 'sheep' },
	{ name: '🐖', rank: 'rare', hp: 8, att: 4, pr: 3, wp: 2, mag: 1, mr: 2, description: 'A happy pink pig.', alt: 'pig' },
	{ name: '🐄', rank: 'rare', hp: 9, att: 4, pr: 4, wp: 2, mag: 1, mr: 2, description: 'A strong farm cow.', alt: 'cow' },
	{ name: '🐕', rank: 'rare', hp: 7, att: 5, pr: 2, wp: 3, mag: 1, mr: 2, description: 'A loyal good doggo.', alt: 'dog,doggo,puppy' },
	{ name: '🐈', rank: 'rare', hp: 6, att: 5, pr: 2, wp: 3, mag: 2, mr: 3, description: 'A sleek clever cat.', alt: 'cat,kitty' },
	// epic
	{ name: '🐊', rank: 'epic', hp: 12, att: 8, pr: 5, wp: 2, mag: 1, mr: 3, description: 'An apex river crocodile.', alt: 'crocodile,croc,gator' },
	{ name: '🐅', rank: 'epic', hp: 11, att: 9, pr: 3, wp: 4, mag: 2, mr: 3, description: 'A fierce striped tiger.', alt: 'tiger' },
	{ name: '🐧', rank: 'epic', hp: 9, att: 5, pr: 4, wp: 4, mag: 4, mr: 5, description: 'A cool arctic penguin.', alt: 'penguin' },
	{ name: '🐘', rank: 'epic', hp: 15, att: 7, pr: 6, wp: 2, mag: 2, mr: 4, description: 'A mighty elephant.', alt: 'elephant' },
	{ name: '🐋', rank: 'epic', hp: 16, att: 6, pr: 5, wp: 4, mag: 4, mr: 5, description: 'A gentle ocean whale.', alt: 'whale' },
	// mythical
	{ name: '🐉', rank: 'mythical', hp: 18, att: 14, pr: 8, wp: 8, mag: 12, mr: 8, description: 'A legendary fire dragon.', alt: 'dragon' },
	{ name: '🦄', rank: 'mythical', hp: 15, att: 10, pr: 6, wp: 10, mag: 14, mr: 10, description: 'A radiant mystic unicorn.', alt: 'unicorn' },
	{ name: '☃️', rank: 'mythical', hp: 16, att: 8, pr: 7, wp: 9, mag: 12, mr: 11, description: 'A frosty enchanted snowman.', alt: 'snowman' },
	{ name: '👻', rank: 'mythical', hp: 13, att: 9, pr: 5, wp: 11, mag: 15, mr: 12, description: 'A spooky playful ghost.', alt: 'ghost' },
	{ name: '🕊️', rank: 'mythical', hp: 14, att: 7, pr: 5, wp: 12, mag: 13, mr: 14, description: 'A serene celestial dove.', alt: 'dove' },
	// legendary
	{ name: '🦊', rank: 'legendary', hp: 20, att: 16, pr: 9, wp: 12, mag: 14, mr: 11, description: 'A mythical nine-tail fox.', alt: 'fox,kitsune' },
	{ name: '🐺', rank: 'legendary', hp: 22, att: 18, pr: 11, wp: 10, mag: 9, mr: 10, description: 'A spirit alpha wolf.', alt: 'wolf' },
	{ name: '🦁', rank: 'legendary', hp: 24, att: 19, pr: 12, wp: 9, mag: 8, mr: 9, description: 'The golden king lion.', alt: 'lion' },
	// fabled
	{ name: '🦚', rank: 'fabled', hp: 26, att: 18, pr: 12, wp: 20, mag: 24, mr: 20, description: 'A fabled prism peacock.', alt: 'peacock' },
	{ name: '🦅', rank: 'fabled', hp: 28, att: 24, pr: 14, wp: 18, mag: 16, mr: 18, description: 'A fabled storm eagle.', alt: 'eagle' },
	// hidden
	{ name: '👑', rank: 'hidden', hp: 32, att: 26, pr: 20, wp: 24, mag: 26, mr: 24, description: 'A hidden royal spirit.', alt: 'crown,royal' },
	// special/conditional
	{ name: '💎', rank: 'gem', hp: 20, att: 15, pr: 18, wp: 15, mag: 20, mr: 18, description: 'A shimmering gem beast.', alt: 'gembeast' },
	{ name: '🔥', rank: 'patreon', hp: 16, att: 14, pr: 8, wp: 10, mag: 14, mr: 10, description: 'A blazing supporter phoenix.', alt: 'phoenix' },
	{ name: '⭐', rank: 'cpatreon', hp: 24, att: 20, pr: 14, wp: 18, mag: 22, mr: 18, description: 'A custom astral star.', alt: 'star,astral' },
	{ name: '🤖', rank: 'bot', hp: 25, att: 22, pr: 18, wp: 16, mag: 14, mr: 16, description: 'A loyal hunting bot.', alt: 'robot,huntbot' },
	{ name: '🌀', rank: 'distorted', hp: 26, att: 22, pr: 15, wp: 20, mag: 26, mr: 20, description: 'A warped anomaly creature.', alt: 'anomaly,distorted' },
];

const SEED_ANIMAL_BY_NAME = new Map(SEED_ANIMALS.map((a) => [a.name, a]));

function createEmptyDb() {
	return {
		version: 1,
		nextUid: 1,
		nextBjid: 1,
		nextTxId: 1,
		users: {},
		cowoncy: {},
		cowoncy_limit: {},
		user_profile: {},
		rep: {},
		lootbox: {},
		crate: {},
		rules: {},
		animal: {},
		animal_count: {},
		blackjack: {},
		blackjack_card: [],
		transactions: [],
		timeout: {},
		user_ban: {},
	};
}

let db = loadDb();

function ensureDir() {
	if (!fs.existsSync(DATA_DIR)) {
		fs.mkdirSync(DATA_DIR, { recursive: true });
	}
}

function loadDb() {
	try {
		if (fs.existsSync(DB_FILE)) {
			const raw = fs.readFileSync(DB_FILE, 'utf8');
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed === 'object') {
				return { ...createEmptyDb(), ...parsed };
			}
		}
	} catch (err) {
		console.warn('[UmU TempDB] Could not read existing temp-db.json, starting fresh:', err.message);
	}
	return createEmptyDb();
}

function saveDb() {
	try {
		ensureDir();
		const payload = JSON.stringify(db, null, 2);
		fs.writeFileSync(TMP_FILE, payload, 'utf8');
		fs.renameSync(TMP_FILE, DB_FILE);
	} catch (err) {
		console.error('[UmU TempDB] Failed to save temp-db.json:', err.message);
	}
}

function reload() {
	db = loadDb();
	return db;
}

function isValidSnowflake(id) {
	return typeof id === 'string' && /^[0-9]{1,25}$/.test(id);
}

function normalizeId(id) {
	if (typeof id === 'bigint') return id.toString();
	return String(id ?? '').trim().replace(/^['"`]|['"`]$/g, '');
}

function ensureUser(id) {
	const key = normalizeId(id);
	if (!isValidSnowflake(key)) return null;
	if (!db.users[key]) {
		db.users[key] = {
			uid: db.nextUid++,
			id: key,
			count: 0,
		};
		saveDb();
	}
	return db.users[key];
}

function findUserByUid(uid) {
	const num = Number(uid);
	return Object.values(db.users).find((u) => Number(u.uid) === num) || null;
}

function ensureCowoncy(id, initialMoney = STARTER_BALANCE) {
	const key = normalizeId(id);
	if (!isValidSnowflake(key)) return null;
	if (!db.cowoncy[key]) {
		db.cowoncy[key] = {
			id: key,
			money: Math.max(0, Math.trunc(Number(initialMoney) || 0)),
			daily: null,
			daily_streak: 0,
		};
		saveDb();
	}
	return db.cowoncy[key];
}

function getCowoncy(id) {
	const row = ensureCowoncy(id, STARTER_BALANCE);
	return row ? Number(row.money) : 0;
}

function setCowoncy(id, amount) {
	const key = normalizeId(id);
	if (!isValidSnowflake(key)) return 0;
	const next = Math.max(0, Math.trunc(Number(amount) || 0));
	const row = ensureCowoncy(key, next);
	row.money = next;
	saveDb();
	return Number(row.money);
}

function adjustCowoncy(id, delta) {
	const key = normalizeId(id);
	if (!isValidSnowflake(key)) return 0;
	const change = Math.trunc(Number(delta) || 0);
	const row = ensureCowoncy(key, STARTER_BALANCE);
	row.money = Math.max(0, Number(row.money) + change);
	saveDb();
	return Number(row.money);
}

function getOrCreateUid(id) {
	const user = ensureUser(id);
	return user ? Number(user.uid) : 0;
}

// ================================= SQL HELPERS =================================

function splitStatements(sql) {
	const out = [];
	let current = '';
	let quote = null;
	for (let i = 0; i < sql.length; i++) {
		const ch = sql[i];
		const prev = i > 0 ? sql[i - 1] : '';
		if (quote) {
			current += ch;
			if (ch === quote && prev !== '\\') {
				quote = null;
			}
		} else if (ch === "'" || ch === '"' || ch === '`') {
			quote = ch;
			current += ch;
		} else if (ch === ';') {
			const trimmed = current.trim();
			if (trimmed) out.push(trimmed);
			current = '';
		} else {
			current += ch;
		}
	}
	const trimmed = current.trim();
	if (trimmed) out.push(trimmed);
	return out;
}

function escapeSqlValue(val) {
	if (val === null || val === undefined) return 'NULL';
	if (typeof val === 'bigint') return val.toString();
	if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
	if (typeof val === 'boolean') return val ? '1' : '0';
	if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
	const str = String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
	return `'${str}'`;
}

function bindVariables(sql, variables) {
	if (variables === undefined || variables === null) return sql;
	const list = Array.isArray(variables) ? variables : [variables];
	if (list.length === 0) return sql;
	let idx = 0;
	let out = '';
	let quote = null;
	for (let i = 0; i < sql.length; i++) {
		const ch = sql[i];
		const prev = i > 0 ? sql[i - 1] : '';
		if (quote) {
			out += ch;
			if (ch === quote && prev !== '\\') quote = null;
		} else if (ch === "'" || ch === '"' || ch === '`') {
			quote = ch;
			out += ch;
		} else if (ch === '?' && idx < list.length) {
			out += escapeSqlValue(list[idx++]);
		} else {
			out += ch;
		}
	}
	return out;
}

function unquote(val) {
	if (val === undefined || val === null) return null;
	let s = String(val).trim();
	if (/^NULL$/i.test(s)) return null;
	if (/^NOW\(\)$/i.test(s)) return new Date().toISOString();
	if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
		s = s.slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
	}
	return s;
}

function splitTopLevelCommas(str) {
	const parts = [];
	let cur = '';
	let quote = null;
	let depth = 0;
	for (let i = 0; i < str.length; i++) {
		const ch = str[i];
		const prev = i > 0 ? str[i - 1] : '';
		if (quote) {
			cur += ch;
			if (ch === quote && prev !== '\\') quote = null;
		} else if (ch === "'" || ch === '"' || ch === '`') {
			quote = ch;
			cur += ch;
		} else if (ch === '(') {
			depth++;
			cur += ch;
		} else if (ch === ')') {
			depth = Math.max(0, depth - 1);
			cur += ch;
		} else if (ch === ',' && depth === 0) {
			parts.push(cur.trim());
			cur = '';
		} else {
			cur += ch;
		}
	}
	if (cur.trim() !== '') parts.push(cur.trim());
	return parts;
}

function parseInsertTuples(valuesStr) {
	const tuples = [];
	let depth = 0;
	let quote = null;
	let start = -1;
	for (let i = 0; i < valuesStr.length; i++) {
		const ch = valuesStr[i];
		const prev = i > 0 ? valuesStr[i - 1] : '';
		if (quote) {
			if (ch === quote && prev !== '\\') quote = null;
		} else if (ch === "'" || ch === '"' || ch === '`') {
			quote = ch;
		} else if (ch === '(') {
			if (depth === 0) start = i + 1;
			depth++;
		} else if (ch === ')') {
			depth--;
			if (depth === 0 && start !== -1) {
				tuples.push(splitTopLevelCommas(valuesStr.slice(start, i)));
				start = -1;
			}
		}
	}
	return tuples;
}

function evalMoneyExpr(expr, current) {
	const e = expr.trim();
	const addMatch = e.match(/^money\s*([+-])\s*(-?\d+)$/i);
	if (addMatch) {
		const delta = parseInt(addMatch[2], 10);
		return Math.max(0, addMatch[1] === '+' ? current + delta : current - delta);
	}
	const greatMatch = e.match(/^GREATEST\s*\(\s*0\s*,\s*money\s*([+-])\s*(-?\d+)\s*\)$/i);
	if (greatMatch) {
		const delta = parseInt(greatMatch[2], 10);
		return Math.max(0, greatMatch[1] === '+' ? current + delta : current - delta);
	}
	const ifMatch = e.match(/^IF\s*\(\s*money\s*>\s*(\d+)\s*,\s*money\s*-\s*(\d+)\s*,\s*0\s*\)$/i);
	if (ifMatch) {
		const limit = parseInt(ifMatch[1], 10);
		const sub = parseInt(ifMatch[2], 10);
		return current > limit ? Math.max(0, current - sub) : 0;
	}
	if (/^-?\d+$/.test(e)) {
		return Math.max(0, parseInt(e, 10));
	}
	return current;
}

function okWrite(changedRows = 1, insertId = 0, affectedRows = changedRows) {
	return {
		affectedRows,
		changedRows,
		insertId,
		fieldCount: 0,
		serverStatus: 2,
		warningCount: 0,
	};
}

function extractIdFromWhere(sql) {
	const m = sql.match(/\b(?:[a-z_]+\.)?id\s*=\s*['"]?([0-9]{1,25})['"]?/i);
	return m ? m[1] : null;
}

function extractUidFromWhere(sql) {
	const m = sql.match(/\b(?:[a-z_]+\.)?uid\s*=\s*['"]?([0-9]+)['"]?/i);
	return m ? Number(m[1]) : null;
}

function resolveUidExpr(expr) {
	const s = String(expr || '').trim();
	const sub = s.match(/SELECT\s+uid\s+FROM\s+user\s+WHERE\s+id\s*=\s*['"]?([0-9]+)['"]?/i);
	if (sub) return getOrCreateUid(sub[1]);
	const num = Number(unquote(s));
	return Number.isFinite(num) && num > 0 ? num : 0;
}

function resolveBjidExpr(expr) {
	const s = String(expr || '').trim();
	const sub = s.match(/SELECT\s+bjid\s+FROM\s+blackjack\s+WHERE\s+id\s*=\s*['"]?([0-9]+)['"]?/i);
	if (sub) {
		const bj = db.blackjack[sub[1]];
		return bj ? Number(bj.bjid) : 0;
	}
	const num = Number(unquote(s));
	return Number.isFinite(num) && num > 0 ? num : 0;
}

function runStatement(rawSql) {
	const sql = rawSql.replace(/\s+/g, ' ').trim();
	if (!sql) return [];
	const upper = sql.toUpperCase();

	// ========================== SELECT ==========================
	if (upper.startsWith('SELECT')) {
		// 1. Cowoncy leaderboard (check before single-user cowoncy SELECT)
		if (/\bFROM\s+cowoncy\b/i.test(sql) && /\bORDER\s+BY\s+money\b/i.test(sql)) {
			const limitMatch = sql.match(/\bLIMIT\s+(\d+)/i);
			const limit = limitMatch ? parseInt(limitMatch[1], 10) : 10;
			return Object.values(db.cowoncy)
				.map((r) => ({ id: r.id, money: Number(r.money) }))
				.sort((a, b) => b.money - a.money)
				.slice(0, limit);
		}

		// 2. Cowoncy + optional LEFT JOIN cowoncy_limit
		if (/\bFROM\s+cowoncy\b/i.test(sql) && !/\bCOUNT\s*\(/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id) return [];
			const row = ensureCowoncy(id, STARTER_BALANCE);
			const minMoney = sql.match(/\b(?:[a-z_]+\.)?money\s*>=\s*(\d+)/i);
			if (minMoney && Number(row.money) < parseInt(minMoney[1], 10)) {
				return [];
			}
			const lim = db.cowoncy_limit[id] || { send: 0, receive: 0, reset: null };
			return [
				{
					id: row.id,
					money: Number(row.money),
					daily: row.daily,
					daily_streak: Number(row.daily_streak || 0),
					send: Number(lim.send || 0),
					receive: Number(lim.receive || 0),
					reset: lim.reset,
				},
			];
		}

		// 2. Cowoncy limit
		if (/\bFROM\s+cowoncy_limit\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id || !db.cowoncy_limit[id]) return [];
			const lim = db.cowoncy_limit[id];
			return [
				{
					id: lim.id,
					send: Number(lim.send || 0),
					receive: Number(lim.receive || 0),
					reset: lim.reset,
				},
			];
		}

		// 3. Blackjack + cards
		if (/\bFROM\s+blackjack\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id) return [];
			const bj = db.blackjack[id];
			if (!bj) return [];
			if (/\bactive\s*=\s*1\b/i.test(sql) && Number(bj.active) !== 1) return [];
			const cards = db.blackjack_card
				.filter((c) => Number(c.bjid) === Number(bj.bjid))
				.sort((a, b) => Number(a.sort) - Number(b.sort) || Number(b.dealer) - Number(a.dealer));
			if (cards.length === 0) {
				if (/\bLEFT\s+JOIN\s+blackjack_card\b/i.test(sql)) {
					return [{ ...bj, card: null, dealer: null, sort: null }];
				}
				return [];
			}
			return cards.map((c) => ({
				bjid: Number(bj.bjid),
				id: bj.id,
				bet: Number(bj.bet),
				date: bj.date,
				active: Number(bj.active),
				card: Number(c.card),
				dealer: Number(c.dealer),
				sort: Number(c.sort),
			}));
		}

		// 4. User profile (must check before generic FROM user)
		if (/\bFROM\s+user_profile\b/i.test(sql)) {
			let uid = extractUidFromWhere(sql);
			if (!uid) {
				const id = extractIdFromWhere(sql);
				if (id && db.users[id]) uid = db.users[id].uid;
			}
			if (!uid || !db.user_profile[uid]) return [];
			return [{ ...db.user_profile[uid] }];
		}

		// 5. User table
		if (/\bFROM\s+user\b/i.test(sql)) {
			if (/\bCOUNT\s*\(/i.test(sql)) {
				const count = Object.keys(db.users).length;
				return [{ 'COUNT(*)': count, count, total: count, users: count }];
			}
			const id = extractIdFromWhere(sql);
			if (id) {
				const u = db.users[id];
				return u ? [{ uid: Number(u.uid), id: u.id, count: Number(u.count || 0) }] : [];
			}
			const uid = extractUidFromWhere(sql);
			if (uid) {
				const u = findUserByUid(uid);
				return u ? [{ uid: Number(u.uid), id: u.id, count: Number(u.count || 0) }] : [];
			}
			return [];
		}

		// 6. Rep / cookies
		if (/\bFROM\s+rep\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id || !db.rep[id]) return [];
			return [{ ...db.rep[id], count: Number(db.rep[id].count || 0) }];
		}

		// 7. Lootbox
		if (/\bFROM\s+lootbox\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id || !db.lootbox[id]) return [];
			return [{ ...db.lootbox[id], boxcount: Number(db.lootbox[id].boxcount || 0) }];
		}

		// 8. Crate
		if (/\bFROM\s+crate\b/i.test(sql)) {
			const uid = extractUidFromWhere(sql);
			if (!uid || !db.crate[uid]) return [];
			return [{ ...db.crate[uid], boxcount: Number(db.crate[uid].boxcount || 0) }];
		}

		// 9. Rules
		if (/\bFROM\s+rules\b/i.test(sql)) {
			let uid = extractUidFromWhere(sql);
			if (!uid) {
				const id = extractIdFromWhere(sql);
				if (id && db.users[id]) uid = db.users[id].uid;
			}
			if (!uid) return [];
			return db.rules[uid] ? [{ ...db.rules[uid] }] : [{ uid, opinion: 1 }];
		}

		// 10. Timeout / Ban
		if (/\bFROM\s+timeout\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			return id && db.timeout[id] ? [{ ...db.timeout[id] }] : [];
		}
		if (/\bFROM\s+user_ban\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			return id && db.user_ban[id] ? [{ ...db.user_ban[id] }] : [];
		}

		// 11. Animal count table
		if (/\bFROM\s+animal_count\b/i.test(sql)) {
			const id = extractIdFromWhere(sql);
			if (!id || !db.animal_count?.[id]) return [];
			return [{ ...db.animal_count[id] }];
		}

		// 12. User animal inventory (supports INNER JOIN animals for zoo)
		if (/\bFROM\s+animal\b/i.test(sql)) {
			if (/\bSUM\s*\(\s*totalcount\s*\)/i.test(sql)) {
				const nm = sql.match(/\bname\s*=\s*(['"][^'"]+['"])/i);
				const name = nm ? unquote(nm[1]) : null;
				const total = Object.values(db.animal || {})
					.filter((r) => !name || r.name === name)
					.reduce((s, r) => s + Number(r.totalcount || 0), 0);
				return [{ total }];
			}
			const id = extractIdFromWhere(sql);
			if (!id) return [];
			const rows = Object.values(db.animal || {}).filter((r) => r.id === id);
			if (/\bJOIN\s+animals\b/i.test(sql)) {
				return rows.map((r) => {
					const meta = SEED_ANIMAL_BY_NAME.get(r.name);
					return {
						id: r.id,
						name: r.name,
						count: Number(r.count || 0),
						totalcount: Number(r.totalcount || 0),
						rank: meta?.rank || 'common',
					};
				});
			}
			return rows.map((r) => ({
				id: r.id,
				name: r.name,
				count: Number(r.count || 0),
				totalcount: Number(r.totalcount || 0),
			}));
		}

		// 13. Static animals catalog table
		if (/\bFROM\s+animals\b/i.test(sql)) {
			const nm = sql.match(/\bname\s*=\s*(['"][^'"]+['"])/i);
			if (nm) {
				const found = SEED_ANIMAL_BY_NAME.get(unquote(nm[1]));
				return found ? [{ ...found }] : [];
			}
			return SEED_ANIMALS.map((a) => ({ ...a }));
		}

		// Safe empty array for secondary/unsupported read tables (marriage, survey, pet_team, etc.)
		return [];
	}

	// ========================== INSERT ==========================
	if (upper.startsWith('INSERT')) {
		const isIgnore = /^INSERT\s+IGNORE\b/i.test(sql);
		const m = sql.match(
			/^INSERT\s+(?:IGNORE\s+)?INTO\s+`?([a-z0-9_]+)`?\s*\(([^)]+)\)\s*VALUES\s*(.+?)(?:\s+ON\s+DUPLICATE\s+KEY\s+UPDATE\s+(.+))?$/i
		);
		if (!m) {
			return okWrite(1, 0);
		}
		const table = m[1].toLowerCase();
		const cols = m[2].split(',').map((c) => c.trim().replace(/`/g, '').toLowerCase());
		const tuples = parseInsertTuples(m[3]);
		const dupClause = m[4] || '';

		let changed = 0;
		let lastInsertId = 0;

		for (const vals of tuples) {
			const rowObj = {};
			cols.forEach((col, i) => {
				rowObj[col] = vals[i];
			});

			if (table === 'cowoncy') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				const moneyVal = Number(unquote(rowObj.money) ?? 0);
				if (!db.cowoncy[id]) {
					db.cowoncy[id] = {
						id,
						money: Math.max(0, Math.trunc(Number.isFinite(moneyVal) ? moneyVal : 0)),
						daily: rowObj.daily !== undefined ? unquote(rowObj.daily) : null,
						daily_streak: rowObj.daily_streak !== undefined ? Number(unquote(rowObj.daily_streak) || 0) : 0,
					};
					changed++;
				} else if (!isIgnore && dupClause) {
					const moneyDup = dupClause.match(/\bmoney\s*=\s*([^,]+)/i);
					if (moneyDup) {
						db.cowoncy[id].money = evalMoneyExpr(moneyDup[1], Number(db.cowoncy[id].money));
						changed++;
					}
				}
			} else if (table === 'user') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				if (!db.users[id]) {
					const uid = db.nextUid++;
					db.users[id] = {
						uid,
						id,
						count: Number(unquote(rowObj.count) || 0),
					};
					lastInsertId = uid;
					changed++;
				} else {
					lastInsertId = Number(db.users[id].uid);
					if (!isIgnore && dupClause) {
						const countDup = dupClause.match(/\bcount\s*=\s*count\s*\+\s*(\d+)/i);
						if (countDup) {
							db.users[id].count = Number(db.users[id].count || 0) + parseInt(countDup[1], 10);
							changed++;
						}
					}
				}
			} else if (table === 'cowoncy_limit') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				const sendVal = rowObj.send !== undefined ? Number(unquote(rowObj.send) || 0) : undefined;
				const recvVal = rowObj.receive !== undefined ? Number(unquote(rowObj.receive) || 0) : undefined;
				const resetVal = rowObj.reset !== undefined ? unquote(rowObj.reset) : new Date().toISOString();
				if (!db.cowoncy_limit[id]) {
					db.cowoncy_limit[id] = {
						id,
						send: sendVal ?? 0,
						receive: recvVal ?? 0,
						reset: resetVal,
					};
					changed++;
				} else if (!isIgnore && dupClause) {
					const assigns = splitTopLevelCommas(dupClause);
					for (const a of assigns) {
						const am = a.match(/^([a-z_]+)\s*=\s*(.+)$/i);
						if (!am) continue;
						const k = am[1].toLowerCase();
						const v = am[2].trim();
						if (k === 'send') db.cowoncy_limit[id].send = Number(unquote(v) || 0);
						else if (k === 'receive') db.cowoncy_limit[id].receive = Number(unquote(v) || 0);
						else if (k === 'reset') db.cowoncy_limit[id].reset = unquote(v);
					}
					changed++;
				}
			} else if (table === 'user_profile') {
				const uid = resolveUidExpr(rowObj.uid);
				if (!uid) continue;
				if (!db.user_profile[uid]) {
					db.user_profile[uid] = {
						uid,
						about: null,
						title: null,
						bid: 1,
						accent: null,
						accent2: null,
						private: 0,
					};
				}
				const target = db.user_profile[uid];
				for (const [k, v] of Object.entries(rowObj)) {
					if (k === 'uid') continue;
					const parsed = unquote(v);
					target[k] = k === 'private' || k === 'bid' ? Number(parsed || 0) : parsed;
				}
				changed++;
			} else if (table === 'rep') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				if (!db.rep[id]) {
					db.rep[id] = {
						id,
						count: Number(unquote(rowObj.count) || 0),
						date: unquote(rowObj.date) || null,
					};
					changed++;
				} else if (!isIgnore && dupClause) {
					const cm = dupClause.match(/\bcount\s*=\s*count\s*\+\s*(\d+)/i);
					if (cm) db.rep[id].count = Number(db.rep[id].count || 0) + parseInt(cm[1], 10);
					changed++;
				}
			} else if (table === 'lootbox') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				const addCount = Number(unquote(rowObj.boxcount) || 0);
				if (!db.lootbox[id]) {
					db.lootbox[id] = {
						id,
						boxcount: addCount,
						claimcount: Number(unquote(rowObj.claimcount) || 0),
						claim: unquote(rowObj.claim) || '2017-01-01',
					};
					changed++;
				} else if (!isIgnore && dupClause) {
					const cm = dupClause.match(/\bboxcount\s*=\s*boxcount\s*\+\s*(\d+)/i);
					db.lootbox[id].boxcount =
						Number(db.lootbox[id].boxcount || 0) + (cm ? parseInt(cm[1], 10) : addCount);
					const ccm = dupClause.match(/\bclaimcount\s*=\s*(\d+)/i);
					if (ccm) db.lootbox[id].claimcount = parseInt(ccm[1], 10);
					const clm = dupClause.match(/\bclaim\s*=\s*('[^']*'|"[^"]*"|NOW\(\))/i);
					if (clm) db.lootbox[id].claim = unquote(clm[1]);
					changed++;
				}
			} else if (table === 'animal') {
				const id = normalizeId(unquote(rowObj.id));
				const name = unquote(rowObj.name);
				if (!isValidSnowflake(id) || !name) continue;
				if (!db.animal) db.animal = {};
				const key = `${id}::${name}`;
				if (!db.animal[key]) {
					db.animal[key] = {
						id,
						name,
						count: Number(unquote(rowObj.count) || 0),
						totalcount: Number(unquote(rowObj.totalcount) || 0),
					};
					changed++;
				}
			} else if (table === 'animal_count') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				if (!db.animal_count) db.animal_count = {};
				if (!db.animal_count[id]) {
					db.animal_count[id] = {
						id,
						hidden: 0,
						fabled: 0,
						cpatreon: 0,
						distorted: 0,
						bot: 0,
						gem: 0,
						legendary: 0,
						patreon: 0,
						mythical: 0,
						special: 0,
						epic: 0,
						rare: 0,
						uncommon: 0,
						common: 0,
					};
				}
				const target = db.animal_count[id];
				for (const [k, v] of Object.entries(rowObj)) {
					if (k === 'id') continue;
					const add = Number(unquote(v) || 0);
					target[k] = Number(target[k] || 0) + add;
				}
				changed++;
			} else if (table === 'crate') {
				const uid = resolveUidExpr(rowObj.uid);
				if (!uid) continue;
				const addCount = Number(unquote(rowObj.boxcount) || 0);
				if (!db.crate[uid]) {
					db.crate[uid] = {
						uid,
						cratetype: Number(unquote(rowObj.cratetype) || 0),
						boxcount: addCount,
						claimcount: Number(unquote(rowObj.claimcount) || 0),
						claim: unquote(rowObj.claim) || '2017-01-01',
					};
					changed++;
				} else if (!isIgnore && dupClause) {
					const cm = dupClause.match(/\bboxcount\s*=\s*boxcount\s*\+\s*(\d+)/i);
					db.crate[uid].boxcount =
						Number(db.crate[uid].boxcount || 0) + (cm ? parseInt(cm[1], 10) : addCount);
					changed++;
				}
			} else if (table === 'blackjack') {
				const id = normalizeId(unquote(rowObj.id));
				if (!isValidSnowflake(id)) continue;
				const existing = db.blackjack[id];
				const bjid = existing ? Number(existing.bjid) : db.nextBjid++;
				db.blackjack[id] = {
					bjid,
					id,
					bet: Number(unquote(rowObj.bet) || 0),
					date: new Date().toISOString(),
					active: rowObj.active !== undefined ? Number(unquote(rowObj.active) || 0) : 1,
				};
				lastInsertId = bjid;
				changed++;
			} else if (table === 'blackjack_card') {
				const bjid = resolveBjidExpr(rowObj.bjid);
				const card = Number(unquote(rowObj.card));
				const dealer = Number(unquote(rowObj.dealer) || 0);
				const sort = Number(unquote(rowObj.sort) || 0);
				if (!bjid || !Number.isFinite(card)) continue;
				const existing = db.blackjack_card.find(
					(c) => Number(c.bjid) === bjid && Number(c.card) === card
				);
				if (existing) {
					existing.dealer = dealer;
					existing.sort = sort;
				} else {
					db.blackjack_card.push({ bjid, card, dealer, sort });
				}
				changed++;
			} else if (table === 'transaction') {
				db.transactions.push({
					id: db.nextTxId++,
					sender: normalizeId(unquote(rowObj.sender)),
					reciever: normalizeId(unquote(rowObj.reciever ?? rowObj.receiver)),
					amount: Number(unquote(rowObj.amount) || 0),
					date: new Date().toISOString(),
				});
				if (db.transactions.length > 500) {
					db.transactions = db.transactions.slice(-500);
				}
				changed++;
			} else if (table === 'rules') {
				const uid = resolveUidExpr(rowObj.uid);
				if (!uid) continue;
				db.rules[uid] = {
					uid,
					opinion: Number(unquote(rowObj.opinion) ?? 1),
				};
				changed++;
			} else {
				changed++;
			}
		}

		if (changed > 0) saveDb();
		return okWrite(changed, lastInsertId);
	}

	// ========================== UPDATE ==========================
	if (upper.startsWith('UPDATE')) {
		const m = sql.match(/^UPDATE\s+(?:IGNORE\s+)?(.+?)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
		if (!m) return okWrite(0);
		const targetPart = m[1].trim();
		const setPart = m[2].trim();
		const wherePart = m[3] ? m[3].trim() : '';

		const tableMatch = targetPart.match(/^`?([a-z0-9_]+)`?/i);
		const table = tableMatch ? tableMatch[1].toLowerCase() : '';

		if (table === 'cowoncy') {
			const inMatch = wherePart.match(/\bid\s+IN\s*\(([^)]+)\)/i);
			const ids = inMatch
				? inMatch[1].split(',').map((s) => normalizeId(unquote(s))).filter(isValidSnowflake)
				: (() => {
						const single = extractIdFromWhere(wherePart);
						return single ? [single] : [];
					})();

			if (ids.length === 0) return okWrite(0);

			let changed = 0;
			const minMoneyMatch = wherePart.match(/\bmoney\s*>=\s*(\d+)/i);
			const moneyGtZero = /\bmoney\s*>\s*0\b/i.test(wherePart);
			const streakCondMatch = wherePart.match(/\bdaily_streak\s*=\s*(\d+)/i);
			const requireInactiveBj = /\bactive\s*=\s*0\s+OR\s+active\s+IS\s+NULL\b/i.test(wherePart);

			for (const id of ids) {
				const row = ensureCowoncy(id, STARTER_BALANCE);
				if (!row) continue;

				if (minMoneyMatch && Number(row.money) < parseInt(minMoneyMatch[1], 10)) continue;
				if (moneyGtZero && Number(row.money) <= 0) continue;
				if (streakCondMatch && Number(row.daily_streak || 0) !== parseInt(streakCondMatch[1], 10)) {
					continue;
				}
				if (requireInactiveBj && db.blackjack[id] && Number(db.blackjack[id].active) === 1) {
					continue;
				}

				const assigns = splitTopLevelCommas(setPart);
				for (const a of assigns) {
					const am = a.match(/^([a-z_]+)\s*=\s*(.+)$/i);
					if (!am) continue;
					const col = am[1].toLowerCase();
					const expr = am[2].trim();
					if (col === 'money') {
						row.money = evalMoneyExpr(expr, Number(row.money));
					} else if (col === 'daily_streak') {
						const sAdd = expr.match(/^daily_streak\s*\+\s*(\d+)$/i);
						row.daily_streak = sAdd
							? Number(row.daily_streak || 0) + parseInt(sAdd[1], 10)
							: Number(unquote(expr) || 0);
					} else if (col === 'daily') {
						row.daily = unquote(expr);
					}
				}
				changed++;
			}

			if (changed > 0) saveDb();
			return okWrite(changed);
		}

		if (table === 'cowoncy_limit') {
			const id = extractIdFromWhere(wherePart);
			if (!id) return okWrite(0);
			if (!db.cowoncy_limit[id]) {
				db.cowoncy_limit[id] = { id, send: 0, receive: 0, reset: new Date().toISOString() };
			}
			const lim = db.cowoncy_limit[id];
			const assigns = splitTopLevelCommas(setPart);
			for (const a of assigns) {
				const am = a.match(/^([a-z_]+)\s*=\s*(.+)$/i);
				if (!am) continue;
				const col = am[1].toLowerCase();
				const expr = am[2].trim();
				if (col === 'send') {
					const sm = expr.match(/^send\s*\+\s*(\d+)$/i);
					lim.send = sm ? Number(lim.send || 0) + parseInt(sm[1], 10) : Number(unquote(expr) || 0);
				} else if (col === 'receive') {
					const rm = expr.match(/^receive\s*\+\s*(\d+)$/i);
					lim.receive = rm
						? Number(lim.receive || 0) + parseInt(rm[1], 10)
						: Number(unquote(expr) || 0);
				} else if (col === 'reset') {
					lim.reset = unquote(expr);
				}
			}
			saveDb();
			return okWrite(1);
		}

		if (table === 'user') {
			const id = extractIdFromWhere(wherePart);
			if (!id) return okWrite(0);
			const u = ensureUser(id);
			const cm = setPart.match(/\bcount\s*=\s*count\s*\+\s*(\d+)/i);
			if (cm) u.count = Number(u.count || 0) + parseInt(cm[1], 10);
			saveDb();
			return okWrite(1);
		}

		if (table === 'blackjack') {
			const id = extractIdFromWhere(wherePart);
			if (!id || !db.blackjack[id]) return okWrite(0);
			const bj = db.blackjack[id];
			if (/\bactive\s*>\s*0\b/i.test(wherePart) && Number(bj.active) <= 0) {
				return okWrite(0);
			}
			const am = setPart.match(/\bactive\s*=\s*(\d+)/i);
			if (am) bj.active = parseInt(am[1], 10);
			saveDb();
			return okWrite(1);
		}

		if (table === 'lootbox') {
			const id = extractIdFromWhere(wherePart);
			if (!id || !db.lootbox[id]) return okWrite(0);
			const sub = setPart.match(/\bboxcount\s*=\s*boxcount\s*([+-])\s*(\d+)/i);
			if (sub) {
				const d = parseInt(sub[2], 10);
				db.lootbox[id].boxcount = Math.max(
					0,
					Number(db.lootbox[id].boxcount || 0) + (sub[1] === '+' ? d : -d)
				);
			}
			const ccm = setPart.match(/\bclaimcount\s*=\s*claimcount\s*\+\s*(\d+)/i);
			if (ccm) {
				db.lootbox[id].claimcount = Number(db.lootbox[id].claimcount || 0) + parseInt(ccm[1], 10);
			}
			saveDb();
			return okWrite(1);
		}

		if (table === 'animal') {
			const id = extractIdFromWhere(wherePart);
			if (!id) return okWrite(0);
			if (!db.animal) db.animal = {};
			const whenMatches = Array.from(
				setPart.matchAll(/WHEN\s+name\s*=\s*(['"])(.*?)\1\s+THEN\s+(\d+)/gi)
			);
			let changed = 0;
			if (whenMatches.length > 0) {
				const seen = new Map();
				for (const wm of whenMatches) {
					if (!seen.has(wm[2])) seen.set(wm[2], parseInt(wm[3], 10));
				}
				for (const [name, delta] of seen.entries()) {
					const key = `${id}::${name}`;
					if (!db.animal[key]) {
						db.animal[key] = { id, name, count: 0, totalcount: 0 };
					}
					db.animal[key].count = Number(db.animal[key].count || 0) + delta;
					db.animal[key].totalcount = Number(db.animal[key].totalcount || 0) + delta;
					changed++;
				}
			}
			if (changed > 0) saveDb();
			return okWrite(changed);
		}

		if (table === 'crate') {
			const uid = extractUidFromWhere(wherePart);
			if (!uid || !db.crate[uid]) return okWrite(0);
			const sub = setPart.match(/\bboxcount\s*=\s*boxcount\s*([+-])\s*(\d+)/i);
			if (sub) {
				const d = parseInt(sub[2], 10);
				db.crate[uid].boxcount = Math.max(
					0,
					Number(db.crate[uid].boxcount || 0) + (sub[1] === '+' ? d : -d)
				);
			}
			saveDb();
			return okWrite(1);
		}

		return okWrite(1);
	}

	// ========================== DELETE ==========================
	if (upper.startsWith('DELETE')) {
		if (/\bFROM\s+blackjack_card\b/i.test(sql)) {
			const bm = sql.match(/WHERE\s+bjid\s*=\s*(.+)$/i);
			const bjid = bm ? resolveBjidExpr(bm[1]) : 0;
			if (!bjid) return okWrite(0);
			const before = db.blackjack_card.length;
			db.blackjack_card = db.blackjack_card.filter((c) => Number(c.bjid) !== bjid);
			const removed = before - db.blackjack_card.length;
			if (removed > 0) saveDb();
			return okWrite(removed);
		}
		return okWrite(0);
	}

	return [];
}

function executeSql(sql, variables) {
	if (typeof sql !== 'string' || !sql.trim()) {
		return [];
	}
	const bound = bindVariables(sql, variables);
	const statements = splitStatements(bound);
	if (statements.length === 0) return [];
	if (statements.length === 1) {
		return runStatement(statements[0]);
	}
	return statements.map((stmt) => runStatement(stmt));
}

module.exports = {
	STARTER_BALANCE,
	DB_FILE,
	getCowoncy,
	setCowoncy,
	adjustCowoncy,
	getOrCreateUid,
	ensureUser,
	ensureCowoncy,
	executeSql,
	reload,
	saveDb,
};
