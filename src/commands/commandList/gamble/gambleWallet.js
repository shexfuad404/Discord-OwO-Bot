/*
 * UmU Bot for Discord
 * Shared wallet helper for economy and gambling commands (cash, addcash, miner, box).
 * Uses real MySQL when configured; otherwise delegates to the unified persistent
 * temporary server store (src/utils/tempDb.js -> .data/temp-db.json) so every
 * command (coinflip, slots, daily, give, blackjack, miner, box, profile) stays in sync.
 */

const tempDb = require('../../../utils/tempDb.js');
const STARTER_BALANCE = tempDb.STARTER_BALANCE;

function isMockDb(p) {
	return Boolean(p?.mysql?.con?.mock);
}

async function getBalance(p, userId) {
	const id = String(userId);
	if (isMockDb(p)) {
		return tempDb.getCowoncy(id);
	}
	const result = await p.query('SELECT money FROM cowoncy WHERE id = ?;', [BigInt(id)]);
	return Number(result?.[0]?.money || 0);
}

async function adjustBalance(p, userId, delta) {
	const id = String(userId);
	const change = Math.trunc(Number(delta) || 0);
	if (isMockDb(p)) {
		return tempDb.adjustCowoncy(id, change);
	}
	if (change >= 0) {
		await p.query(
			'INSERT INTO cowoncy (id, money) VALUES (?, ?) ON DUPLICATE KEY UPDATE money = money + ?;',
			[BigInt(id), change, change]
		);
	} else {
		await p.query('UPDATE cowoncy SET money = GREATEST(0, money + ?) WHERE id = ?;', [
			change,
			BigInt(id),
		]);
	}
	return await getBalance(p, id);
}

async function setBalance(p, userId, value) {
	const id = String(userId);
	const next = Math.max(0, Math.trunc(Number(value) || 0));
	if (isMockDb(p)) {
		return tempDb.setCowoncy(id, next);
	}
	await p.query(
		'INSERT INTO cowoncy (id, money) VALUES (?, ?) ON DUPLICATE KEY UPDATE money = ?;',
		[BigInt(id), next, next]
	);
	return await getBalance(p, id);
}

module.exports = {
	getBalance,
	adjustBalance,
	setBalance,
	isMockDb,
	STARTER_BALANCE,
};
