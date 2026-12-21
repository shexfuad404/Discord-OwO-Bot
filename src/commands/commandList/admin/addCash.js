/*
 * UmU Bot for Discord
 * Owner/Admin command to add, subtract, or set a user's cowoncy balance.
 * Usage:
 *   umu addcash 5000
 *   umu addcash @user 5000
 *   umu addcash 294614958329561088 5000
 *   umu setcash @user 10000
 */

const CommandInterface = require('../../CommandInterface.js');
const wallet = require('../gamble/gambleWallet.js');

module.exports = new CommandInterface({
	alias: ['addcash', 'addmoney', 'givecash', 'setcash'],

	owner: true,
	admin: true,

	execute: async function (p) {
		const args = p.args || [];
		if (args.length < 1) {
			return p.errorMsg(', usage: `umu addcash [@user|userID] <amount>` or `umu setcash [@user|userID] <amount>`', 5000);
		}

		let targetUser = p.msg.author;
		let targetId = p.msg.author.id;
		let amountArg = args[0];

		if (args.length >= 2) {
			const mentionMatch = String(args[0]).match(/^<@!?([0-9]{15,22})>$/);
			const idMatch = /^[0-9]{15,22}$/.test(String(args[0])) ? args[0] : null;
			if (mentionMatch) {
				targetId = mentionMatch[1];
				targetUser = p.getMention(args[0]) || (await p.fetch.getUser(targetId).catch(() => null)) || { id: targetId, username: targetId };
				amountArg = args[1];
			} else if (idMatch) {
				targetId = idMatch;
				targetUser = (await p.fetch.getUser(targetId).catch(() => null)) || { id: targetId, username: targetId };
				amountArg = args[1];
			} else {
				return p.errorMsg(', invalid user! Use `@mention`, a user ID, or just `umu addcash <amount>`.', 5000);
			}
		}

		const cleaned = String(amountArg).replace(/,/g, '');
		if (!/^-?\d+$/.test(cleaned)) {
			return p.errorMsg(', amount must be a whole number (example: `5000` or `25000`).', 4000);
		}

		const amount = parseInt(cleaned, 10);
		const maxLimit = 1000000000;
		if (Math.abs(amount) > maxLimit) {
			return p.errorMsg(`, amount must be within ±${p.global.toFancyNum(maxLimit)}.`, 4000);
		}

		const isSet = p.command === 'setcash';
		if (isSet && amount < 0) {
			return p.errorMsg(', balance cannot be set to a negative number.', 4000);
		}

		const before = await wallet.getBalance(p, targetId);
		const after = isSet
			? await wallet.setBalance(p, targetId, amount)
			: await wallet.adjustBalance(p, targetId, amount);
		const delta = after - before;

		const coin = p.config.emoji.cowoncy;
		const displayName = targetUser?.username ? p.getName(targetUser) : targetId;
		const embed = {
			title: isSet ? '💰 Balance Updated' : delta >= 0 ? '✅ Cash Added' : '⚠️ Cash Removed',
			description: isSet
				? `Set **${displayName}**'s balance to ${coin} **${p.global.toFancyNum(after)}**.`
				: `${delta >= 0 ? 'Added' : 'Removed'} ${coin} **${p.global.toFancyNum(Math.abs(delta))}** ${delta >= 0 ? 'to' : 'from'} **${displayName}**.`,
			color: delta >= 0 || isSet ? p.config.success_color : p.config.fail_color,
			fields: [
				{ name: 'User', value: `<@${targetId}>`, inline: true },
				{ name: 'Previous', value: `${coin} \`${p.global.toFancyNum(before)}\``, inline: true },
				{ name: 'New Balance', value: `${coin} \`${p.global.toFancyNum(after)}\``, inline: true },
			],
			footer: {
				text: wallet.isMockDb(p)
					? 'UmU Bot • Admin Cash (Temp Server DB)'
					: 'UmU Bot • Admin Cash',
				icon_url: p.client.user?.avatarURL || undefined,
			},
			timestamp: new Date().toISOString(),
		};

		await p.send({ embeds: [embed] });
	},
});
