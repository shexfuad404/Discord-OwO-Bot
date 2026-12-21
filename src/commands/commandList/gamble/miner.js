/*
 * UmU Bot for Discord
 * Interactive 4x4 Mines gambling game (umu miner [bet] [mines]).
 */

const CommandInterface = require('../../CommandInterface.js');
const random = require('random-number-csprng');
const wallet = require('./gambleWallet.js');

const GRID_SIZE = 4; // 4x4 = 16 tiles (fits cleanly inside Discord's 5-row button limit)
const TOTAL_TILES = GRID_SIZE * GRID_SIZE;
const MAX_BET = 250000;
const HOUSE_EDGE = 0.97;
const GAME_IDLE_MS = 120000;

function calcMultiplier(mines, safeRevealed) {
	if (safeRevealed <= 0) return 1;
	let prob = 1;
	for (let i = 0; i < safeRevealed; i++) {
		prob *= (TOTAL_TILES - mines - i) / (TOTAL_TILES - i);
	}
	const raw = HOUSE_EDGE / prob;
	return Math.max(1.01, Math.floor(raw * 100) / 100);
}

async function generateMineSet(mineCount) {
	const mines = new Set();
	while (mines.size < mineCount) {
		const idx = await random(0, TOTAL_TILES - 1);
		mines.add(idx);
	}
	return mines;
}

function buildComponents(state, ended = false, hitIndex = -1) {
	const rows = [];
	for (let r = 0; r < GRID_SIZE; r++) {
		const row = { type: 1, components: [] };
		for (let c = 0; c < GRID_SIZE; c++) {
			const idx = r * GRID_SIZE + c;
			const isMine = state.mines.has(idx);
			const isRevealed = state.revealed.has(idx);

			let style = 2; // Secondary (gray)
			let label = '\u200b';
			let emoji = { name: '❔' };
			let disabled = ended || isRevealed;

			if (isRevealed && !isMine) {
				style = 3; // Success (green)
				emoji = { name: '💎' };
			} else if (ended && isMine) {
				style = idx === hitIndex ? 4 : 2; // Danger red on triggered bomb
				emoji = { name: idx === hitIndex ? '💥' : '💣' };
			} else if (ended && !isMine) {
				emoji = { name: '🔹' };
			}

			row.components.push({
				type: 2,
				custom_id: `miner_tile_${idx}`,
				style,
				label,
				emoji,
				disabled,
			});
		}
		rows.push(row);
	}

	const safeCount = state.revealed.size;
	const mult = calcMultiplier(state.mineCount, safeCount);
	const cashoutAmount = Math.floor(state.bet * mult);

	rows.push({
		type: 1,
		components: [
			{
				type: 2,
				custom_id: 'miner_cashout',
				label: safeCount > 0 ? `Cash Out (${cashoutAmount.toLocaleString()})` : 'Cash Out',
				style: 3,
				emoji: { name: '💰' },
				disabled: ended || safeCount === 0,
			},
			{
				type: 2,
				custom_id: 'miner_cancel',
				label: 'Cancel',
				style: 4,
				emoji: { name: '✖️' },
				disabled: ended,
			},
		],
	});

	return rows;
}

function buildEmbed(p, state, status = 'playing', payout = 0, balance = 0) {
	const safeCount = state.revealed.size;
	const totalSafe = TOTAL_TILES - state.mineCount;
	const mult = calcMultiplier(state.mineCount, safeCount);
	const nextMult = calcMultiplier(state.mineCount, Math.min(totalSafe, safeCount + 1));
	const coin = p.config.emoji.cowoncy;

	let title = '⛏️ UmU Miner — Pick a Tile';
	let color = p.config.embed_color;
	let description = `Find **💎 Gems** and avoid **💣 Mines**!\nCash out anytime to lock in your winnings.`;

	if (status === 'won' || status === 'jackpot') {
		title = status === 'jackpot' ? '🏆 PERFECT CLEAR — JACKPOT!' : '💰 Cashed Out — You Won!';
		color = p.config.success_color;
		const profit = payout - state.bet;
		description = `You cleared **${safeCount}/${totalSafe}** gems at **${mult.toFixed(2)}x**!\n**Payout:** ${coin} **${p.global.toFancyNum(payout)}** (+${p.global.toFancyNum(profit)})`;
	} else if (status === 'lost') {
		title = '💥 BOOM! You Hit a Mine';
		color = p.config.fail_color;
		description = `You hit a mine after finding **${safeCount}** gem${safeCount === 1 ? '' : 's'}.\n**Lost:** ${coin} **${p.global.toFancyNum(state.bet)}**`;
	} else if (status === 'cancelled') {
		title = '🛑 Miner Game Cancelled';
		color = p.config.timeout_color;
		description =
			safeCount === 0
				? `Your bet of ${coin} **${p.global.toFancyNum(state.bet)}** has been refunded.`
				: `Game ended early. You cashed out ${coin} **${p.global.toFancyNum(payout)}** (${mult.toFixed(2)}x).`;
	}

	const fields = [
		{ name: 'Bet', value: `${coin} \`${p.global.toFancyNum(state.bet)}\``, inline: true },
		{ name: 'Mines', value: `💣 \`${state.mineCount}\` / ${TOTAL_TILES}`, inline: true },
		{ name: 'Multiplier', value: `📈 \`${mult.toFixed(2)}x\``, inline: true },
	];

	if (status === 'playing') {
		fields.push(
			{ name: 'Gems Found', value: `💎 \`${safeCount} / ${totalSafe}\``, inline: true },
			{ name: 'Next Tile', value: `✨ \`${nextMult.toFixed(2)}x\``, inline: true },
			{
				name: 'Current Value',
				value: `${coin} \`${p.global.toFancyNum(Math.floor(state.bet * mult))}\``,
				inline: true,
			}
		);
	} else {
		fields.push({
			name: 'Balance',
			value: `${coin} \`${p.global.toFancyNum(balance)}\``,
			inline: true,
		});
	}

	return {
		title,
		description,
		color,
		author: {
			name: p.getName(),
			icon_url: p.msg.author.avatarURL,
		},
		fields,
		footer: {
			text: wallet.isMockDb(p) ? 'UmU Bot • Miner (Practice Balance)' : 'UmU Bot • Miner',
			icon_url: p.client.user?.avatarURL || undefined,
		},
		timestamp: new Date().toISOString(),
	};
}

module.exports = new CommandInterface({
	alias: ['miner', 'mine', 'mines'],

	args: '{bet} {mines:1-12}',

	desc: 'Play interactive Mines! Click hidden tiles to uncover gems and cash out before hitting a bomb.',

	example: ['umu miner 100 3', 'umu mine 500 5', 'umu miner all 3'],

	related: ['umu box', 'umu cowoncy', 'umu coinflip'],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['gambling'],

	cooldown: 5000,
	half: 90,
	six: 500,

	execute: async function (p) {
		const args = p.args;
		const balance = await wallet.getBalance(p, p.msg.author.id);

		// Parse bet
		let bet = 100;
		if (args[0]) {
			const rawBet = args[0].toLowerCase();
			if (rawBet === 'all') {
				bet = Math.min(balance, MAX_BET);
			} else if (p.global.isInt(rawBet)) {
				bet = parseInt(rawBet, 10);
			} else {
				return p.errorMsg(', usage: `umu miner [bet] [mines 1-12]`', 4000);
			}
		}

		// Parse mine count
		let mineCount = 3;
		if (args[1]) {
			if (!p.global.isInt(args[1])) {
				return p.errorMsg(', mine count must be a number from `1` to `12`!', 4000);
			}
			mineCount = parseInt(args[1], 10);
		}

		if (bet <= 0) {
			return p.errorMsg(', bet must be greater than `0`!', 3500);
		}
		if (bet > MAX_BET) bet = MAX_BET;
		if (mineCount < 1 || mineCount > 12) {
			return p.errorMsg(', choose between `1` and `12` mines!', 3500);
		}
		if (balance < bet) {
			return p.errorMsg(
				`, you don't have enough cowoncy! (Balance: **${p.global.toFancyNum(balance)}**)`,
				4000
			);
		}

		await wallet.adjustBalance(p, p.msg.author.id, -bet);

		const state = {
			bet,
			mineCount,
			mines: await generateMineSet(mineCount),
			revealed: new Set(),
			finished: false,
		};

		const sentMsg = await p.send({
			embeds: [buildEmbed(p, state, 'playing')],
			components: buildComponents(state, false),
		});

		if (!sentMsg) {
			await wallet.adjustBalance(p, p.msg.author.id, bet);
			return;
		}

		const totalSafe = TOTAL_TILES - mineCount;
		const filter = (customId, user) =>
			user.id === p.msg.author.id &&
			(customId.startsWith('miner_tile_') ||
				customId === 'miner_cashout' ||
				customId === 'miner_cancel');

		const collector = p.interactionCollector.create(sentMsg, filter, { idle: GAME_IDLE_MS });

		collector.on('collect', async (customId, _user, ack) => {
			if (state.finished) return;

			if (customId === 'miner_cashout') {
				state.finished = true;
				collector.stop('done');
				const mult = calcMultiplier(state.mineCount, state.revealed.size);
				const payout = Math.floor(state.bet * mult);
				const newBal = await wallet.adjustBalance(p, p.msg.author.id, payout);
				await ack({
					embeds: [buildEmbed(p, state, 'won', payout, newBal)],
					components: buildComponents(state, true),
				});
				return;
			}

			if (customId === 'miner_cancel') {
				state.finished = true;
				collector.stop('done');
				const payout =
					state.revealed.size === 0
						? state.bet
						: Math.floor(state.bet * calcMultiplier(state.mineCount, state.revealed.size));
				const newBal = await wallet.adjustBalance(p, p.msg.author.id, payout);
				await ack({
					embeds: [buildEmbed(p, state, 'cancelled', payout, newBal)],
					components: buildComponents(state, true),
				});
				return;
			}

			const idx = parseInt(customId.replace('miner_tile_', ''), 10);
			if (Number.isNaN(idx) || idx < 0 || idx >= TOTAL_TILES || state.revealed.has(idx)) {
				await ack({
					embeds: [buildEmbed(p, state, 'playing')],
					components: buildComponents(state, false),
				});
				return;
			}

			if (state.mines.has(idx)) {
				state.finished = true;
				collector.stop('done');
				const newBal = await wallet.getBalance(p, p.msg.author.id);
				await ack({
					embeds: [buildEmbed(p, state, 'lost', 0, newBal)],
					components: buildComponents(state, true, idx),
				});
				return;
			}

			state.revealed.add(idx);

			// Check for full clear jackpot
			if (state.revealed.size >= totalSafe) {
				state.finished = true;
				collector.stop('done');
				const mult = calcMultiplier(state.mineCount, state.revealed.size);
				const payout = Math.floor(state.bet * mult);
				const newBal = await wallet.adjustBalance(p, p.msg.author.id, payout);
				await ack({
					embeds: [buildEmbed(p, state, 'jackpot', payout, newBal)],
					components: buildComponents(state, true),
				});
				return;
			}

			await ack({
				embeds: [buildEmbed(p, state, 'playing')],
				components: buildComponents(state, false),
			});
		});

		collector.on('end', async (reason) => {
			if (state.finished || reason === 'done') return;
			state.finished = true;
			const payout =
				state.revealed.size === 0
					? state.bet
					: Math.floor(state.bet * calcMultiplier(state.mineCount, state.revealed.size));
			const newBal = await wallet.adjustBalance(p, p.msg.author.id, payout);
			try {
				await sentMsg.edit({
					embeds: [buildEmbed(p, state, 'cancelled', payout, newBal)],
					components: buildComponents(state, true),
				});
			} catch {
				// Message deleted or missing permissions
			}
		});
	},
});
