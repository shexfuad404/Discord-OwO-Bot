/*
 * UmU Bot for Discord
 * Interactive Mystery Box gambling game (umu box [bet]).
 */

const CommandInterface = require('../../CommandInterface.js');
const random = require('random-number-csprng');
const wallet = require('./gambleWallet.js');

const MAX_BET = 250000;
const BOX_COUNT = 4;
const IDLE_MS = 60000;

// Weighted mystery box outcomes
const OUTCOMES = [
	{ mult: 0, emoji: '💣', label: 'Trap', weight: 32 },
	{ mult: 0.5, emoji: '🪙', label: 'Half Back', weight: 24 },
	{ mult: 1.25, emoji: '✨', label: 'Small Win', weight: 18 },
	{ mult: 2, emoji: '💎', label: 'Big Win', weight: 13 },
	{ mult: 3, emoji: '🔥', label: 'Mega Win', weight: 8 },
	{ mult: 5, emoji: '👑', label: 'Super Win', weight: 4 },
	{ mult: 10, emoji: '🌟', label: 'JACKPOT', weight: 1 },
];
const TOTAL_WEIGHT = OUTCOMES.reduce((sum, o) => sum + o.weight, 0);

async function rollOutcome() {
	let pick = await random(1, TOTAL_WEIGHT);
	for (const o of OUTCOMES) {
		pick -= o.weight;
		if (pick <= 0) return o;
	}
	return OUTCOMES[0];
}

async function rollBoxes() {
	const boxes = [];
	for (let i = 0; i < BOX_COUNT; i++) {
		boxes.push(await rollOutcome());
	}
	return boxes;
}

function buildBoxButtons(boxes, pickedIndex = -1, ended = false) {
	const row = { type: 1, components: [] };
	for (let i = 0; i < BOX_COUNT; i++) {
		const b = boxes[i];
		if (!ended) {
			row.components.push({
				type: 2,
				custom_id: `box_pick_${i}`,
				label: `Box ${i + 1}`,
				emoji: { name: '🎁' },
				style: 1, // Primary indigo/blurple
				disabled: false,
			});
		} else {
			const isPicked = i === pickedIndex;
			const style = isPicked ? (b.mult >= 1 ? 3 : 4) : 2;
			row.components.push({
				type: 2,
				custom_id: `box_pick_${i}`,
				label: `${b.mult}x`,
				emoji: { name: b.emoji },
				style,
				disabled: true,
			});
		}
	}

	const rows = [row];
	if (ended) {
		rows.push({
			type: 1,
			components: [
				{
					type: 2,
					custom_id: 'box_replay',
					label: 'Play Again',
					emoji: { name: '🔄' },
					style: 1,
					disabled: pickedIndex === -2, // disabled on timeout
				},
			],
		});
	}
	return rows;
}

function buildBoxEmbed(p, bet, boxes, pickedIndex = -1, balance = 0, timedOut = false) {
	const coin = p.config.emoji.cowoncy;

	if (timedOut) {
		return {
			title: '⏱️ Mystery Box Expired',
			description: `You didn't pick a box in time. Your bet of ${coin} **${p.global.toFancyNum(bet)}** was refunded.`,
			color: p.config.timeout_color,
			fields: [{ name: 'Balance', value: `${coin} \`${p.global.toFancyNum(balance)}\``, inline: true }],
			footer: {
				text: wallet.isMockDb(p) ? 'UmU Bot • Mystery Box (Practice Balance)' : 'UmU Bot • Mystery Box',
				icon_url: p.client.user?.avatarURL || undefined,
			},
			timestamp: new Date().toISOString(),
		};
	}

	if (pickedIndex < 0) {
		return {
			title: '🎁 UmU Mystery Box',
			description:
				`Choose **1 of 4** mystery boxes to reveal your prize!\n` +
				`Possible multipliers: \`0x\` • \`0.5x\` • \`1.25x\` • \`2x\` • \`3x\` • \`5x\` • \`10x JACKPOT\``,
			color: p.config.embed_color,
			author: {
				name: p.getName(),
				icon_url: p.msg.author.avatarURL,
			},
			fields: [
				{ name: 'Wager', value: `${coin} \`${p.global.toFancyNum(bet)}\``, inline: true },
				{ name: 'Max Win', value: `${coin} \`${p.global.toFancyNum(bet * 10)}\``, inline: true },
			],
			footer: {
				text: wallet.isMockDb(p) ? 'UmU Bot • Mystery Box (Practice Balance)' : 'UmU Bot • Mystery Box',
				icon_url: p.client.user?.avatarURL || undefined,
			},
			timestamp: new Date().toISOString(),
		};
	}

	const chosen = boxes[pickedIndex];
	const payout = Math.floor(bet * chosen.mult);
	const profit = payout - bet;
	const isWin = chosen.mult >= 1;
	const isJackpot = chosen.mult >= 5;

	const revealLines = boxes
		.map((b, i) => {
			const marker = i === pickedIndex ? '▶️' : '▫️';
			const tag = i === pickedIndex ? ' **(Your Pick)**' : '';
			return `${marker} **Box ${i + 1}:** ${b.emoji} \`${b.mult}x\` ${b.label}${tag}`;
		})
		.join('\n');

	return {
		title: isJackpot
			? `${chosen.emoji} ${chosen.label}! (${chosen.mult}x)`
			: isWin
				? `${chosen.emoji} You Won! (${chosen.mult}x)`
				: `${chosen.emoji} ${chosen.label} (${chosen.mult}x)`,
		description:
			`${revealLines}\n\n` +
			`**Payout:** ${coin} **${p.global.toFancyNum(payout)}** ` +
			`(${profit >= 0 ? '+' : ''}${p.global.toFancyNum(profit)})`,
		color: isJackpot ? 0xf59e0b : isWin ? p.config.success_color : p.config.fail_color,
		author: {
			name: p.getName(),
			icon_url: p.msg.author.avatarURL,
		},
		fields: [
			{ name: 'Bet', value: `${coin} \`${p.global.toFancyNum(bet)}\``, inline: true },
			{ name: 'Balance', value: `${coin} \`${p.global.toFancyNum(balance)}\``, inline: true },
		],
		footer: {
			text: wallet.isMockDb(p) ? 'UmU Bot • Mystery Box (Practice Balance)' : 'UmU Bot • Mystery Box',
			icon_url: p.client.user?.avatarURL || undefined,
		},
		timestamp: new Date().toISOString(),
	};
}

module.exports = new CommandInterface({
	alias: ['box', 'boxes', 'mysterybox'],

	args: '{bet}',

	desc: 'Open 1 of 4 secret Mystery Boxes for up to a 10x jackpot!',

	example: ['umu box 100', 'umu box 1000', 'umu box all'],

	related: ['umu miner', 'umu coinflip', 'umu slots'],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['gambling'],

	cooldown: 4000,
	half: 90,
	six: 500,

	execute: async function (p) {
		const args = p.args;
		let balance = await wallet.getBalance(p, p.msg.author.id);

		let bet = 100;
		if (args[0]) {
			const rawBet = args[0].toLowerCase();
			if (rawBet === 'all') {
				bet = Math.min(balance, MAX_BET);
			} else if (p.global.isInt(rawBet)) {
				bet = parseInt(rawBet, 10);
			} else {
				return p.errorMsg(', usage: `umu box [bet]`', 3500);
			}
		}

		if (bet <= 0) {
			return p.errorMsg(', bet must be greater than `0`!', 3500);
		}
		if (bet > MAX_BET) bet = MAX_BET;
		if (balance < bet) {
			return p.errorMsg(
				`, you don't have enough cowoncy! (Balance: **${p.global.toFancyNum(balance)}**)`,
				4000
			);
		}

		let state = {
			bet,
			boxes: await rollBoxes(),
			opened: false,
		};

		await wallet.adjustBalance(p, p.msg.author.id, -bet);

		const sentMsg = await p.send({
			embeds: [buildBoxEmbed(p, state.bet, state.boxes, -1)],
			components: buildBoxButtons(state.boxes, -1, false),
		});

		if (!sentMsg) {
			await wallet.adjustBalance(p, p.msg.author.id, bet);
			return;
		}

		const filter = (customId, user) =>
			user.id === p.msg.author.id && (customId.startsWith('box_pick_') || customId === 'box_replay');

		const collector = p.interactionCollector.create(sentMsg, filter, { idle: IDLE_MS });

		collector.on('collect', async (customId, _user, ack, err) => {
			if (customId === 'box_replay') {
				const curBal = await wallet.getBalance(p, p.msg.author.id);
				if (curBal < state.bet) {
					return err(`🚫 **|** You need **${p.global.toFancyNum(state.bet)}** cowoncy to play again!`);
				}
				await wallet.adjustBalance(p, p.msg.author.id, -state.bet);
				state.boxes = await rollBoxes();
				state.opened = false;
				await ack({
					embeds: [buildBoxEmbed(p, state.bet, state.boxes, -1)],
					components: buildBoxButtons(state.boxes, -1, false),
				});
				return;
			}

			if (state.opened) return;
			const pickedIndex = parseInt(customId.replace('box_pick_', ''), 10);
			if (Number.isNaN(pickedIndex) || pickedIndex < 0 || pickedIndex >= BOX_COUNT) return;

			state.opened = true;
			const payout = Math.floor(state.bet * state.boxes[pickedIndex].mult);
			balance = payout > 0 ? await wallet.adjustBalance(p, p.msg.author.id, payout) : await wallet.getBalance(p, p.msg.author.id);

			await ack({
				embeds: [buildBoxEmbed(p, state.bet, state.boxes, pickedIndex, balance)],
				components: buildBoxButtons(state.boxes, pickedIndex, true),
			});
		});

		collector.on('end', async () => {
			if (!state.opened) {
				const refunded = await wallet.adjustBalance(p, p.msg.author.id, state.bet);
				try {
					await sentMsg.edit({
						embeds: [buildBoxEmbed(p, state.bet, state.boxes, -2, refunded, true)],
						components: buildBoxButtons(state.boxes, -2, true),
					});
				} catch {
					// Message deleted or missing permissions
				}
			} else {
				try {
					await sentMsg.edit({
						components: buildBoxButtons(state.boxes, -2, true),
					});
				} catch {
					// Ignore edit failures
				}
			}
		});
	},
});
