/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');
const mysql = require('../../../botHandlers/mysqlHandler.js');

const description =
	'• Any actions performed to gain an unfair advantage over other users are against the rules:\n' +
	'  ↳ Using macros or automation scripts for any commands\n' +
	'  ↳ Using multiple accounts to farm or transfer items\n\n' +
	'• Do **not** abuse exploits — report any bugs you discover.\n\n' +
	'• You may **not** sell or trade cowoncy or bot items for anything outside of UmU Bot.';
const agreeEmoji = '👍';
const warningEmoji = '⚠️';

let agreeCount = 0;
setInterval(updateCount, 1000 * 60 * 60 * 3);

module.exports = new CommandInterface({
	alias: ['rule', 'rules'],

	args: '',

	desc: 'Display the rules for UmU Bot!',

	example: [],

	related: ['umu help'],

	permissions: ['sendMessages', 'embedLinks', 'attachFiles', 'addReactions'],

	group: ['utility'],

	cooldown: 10000,
	half: 80,
	six: 500,

	execute: async function (p) {
		let sql = 'SELECT rules.* FROM rules INNER JOIN user ON user.uid = rules.uid WHERE id = ?;';
		let result = await p.query(sql, [BigInt(p.msg.author.id)]).catch(console.error);

		let voted = false;
		if (result && result[0]) voted = true;

		let descriptionExtra = '';
		if (!voted)
			descriptionExtra =
				'\n\n*Click the button below to confirm you will follow these rules.*';
		else if (result[0].opinion == 1)
			descriptionExtra = '\n\n✅ **UmU!** You have already accepted these rules.';
		else
			descriptionExtra = '\n\nYou previously declined, though you must still follow these rules.';

		let embed = {
			title: 'Community Rules & Fair Play',
			description: description + descriptionExtra,
			color: p.config.embed_color,
			footer: {
				text: `UmU Bot • ${p.global.toFancyNum(agreeCount)} users accepted`,
				icon_url: p.client.user?.avatarURL || undefined,
			},
			author: {
				name: 'UmU Bot Rules',
				icon_url: p.client.user?.avatarURL,
			},
			timestamp: new Date().toISOString(),
		};

		let content;
		if (!voted) {
			content = `${warningEmoji} **You must accept these rules to use UmU Bot!**`;
		}

		let components = !voted
			? [
					{
						type: 1,
						components: [
							{
								type: 2,
								label: 'I accept the UmU Bot Rules',
								style: 3,
								custom_id: 'accept_rules',
								emoji: {
									id: null,
									name: agreeEmoji,
								},
							},
						],
					},
			  ]
			: null;
		let message = await p.send({ content, embed, components });

		if (voted) return;
		let filter = (componentName, user) =>
			componentName === 'accept_rules' && user.id === p.msg.author.id;
		let collector = p.interactionCollector.create(message, filter, {
			time: 900000,
		});

		collector.on('collect', async (component, user, ack) => {
			collector.stop('done');

			let sql =
				'INSERT IGNORE INTO rules (uid,opinion) VALUES ((SELECT uid FROM user WHERE id = ?),1)';
			embed.footer.text = `UmU Bot • ${p.global.toFancyNum(agreeCount + 1)} users accepted`;
			embed.description = description + '\n\n✅ **UmU!** You accepted the rules. Have fun!';
			sql = 'INSERT IGNORE INTO user (id,count) VALUES (?,0);' + sql;

			result = await p.query(sql, [BigInt(user.id), BigInt(user.id)]);
			embed.color = p.config.success_color;
			components[0].components[0].disabled = true;
			await ack({ embed, components });
			p.msg.author.acceptedRules = true;
		});

		collector.on('end', async (reason) => {
			if (reason != 'done') {
				embed.color = p.config.timeout_color;
				components[0].components[0].disabled = true;
				try {
					await message.edit({
						content: `${warningEmoji} **You must accept these rules to use UmU Bot!**\nThis prompt has expired.`,
						embed: embed,
						components,
					});
				} catch (err) {
					console.error(`[${message.id}] Could not edit message`);
				}
			}
		});
	},
});

async function updateCount() {
	const sql = 'SELECT COUNT(*) as agree FROM rules WHERE opinion = 1;';
	const result = await mysql.query(sql);
	agreeCount = result[0]?.agree || 0;
}
updateCount();
