/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');
const request = require('request');

module.exports = new CommandInterface({
	alias: ['stats', 'stat', 'info'],

	args: '',

	desc: 'Display live UmU Bot statistics and server info.',

	example: [],

	related: [],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['utility'],

	cooldown: 60000,
	half: 100,
	six: 500,

	execute: async function (p) {
		const client = p.client;
		const msg = p.msg;
		let sql = 'SELECT COUNT(*) user,sum(count) AS total FROM user;';
		sql +=
			'SELECT SUM(common) AS common, SUM(uncommon) AS uncommon, SUM(rare) AS rare, SUM(epic) AS epic, SUM(mythical) AS mythical, SUM(legendary) AS legendary FROM animal_count;';
		sql += 'SELECT command FROM disabled WHERE channel = ' + msg.channel.id + ';';

		let info = { guilds: client.guilds?.size || 0, users: client.users?.size || 0 };
		try {
			if (process.env.SHARDER_HOST) {
				info = await fetchInfo();
			}
		} catch {
			// Fallback to local shard cache counts
		}

		const shard = p.client.shards.get(p.client.guildShardMap[p.msg.channel.guild.id]);
		const ping = shard ? shard.latency : 0;

		const rows = await p.query(sql);
		const aRow = rows[1]?.[0] || {};
		const totalAnimals =
			(parseInt(aRow.common) || 0) +
			(parseInt(aRow.uncommon) || 0) +
			(parseInt(aRow.rare) || 0) +
			(parseInt(aRow.epic) || 0) +
			(parseInt(aRow.mythical) || 0) +
			(parseInt(aRow.legendary) || 0);
		const disabledList = (rows[2] || []).map((r) => r.command).join(', ') || 'None';

		const embed = {
			title: 'UmU Bot — Statistics',
			description: `Need help with commands? Run \`${p.config.prefix} help\`.`,
			color: p.config.embed_color,
			thumbnail: client.user?.avatarURL ? { url: client.user.avatarURL } : undefined,
			author: {
				name: 'UmU Bot',
				url: p.config.invitelink,
				icon_url: client.user?.avatarURL || undefined,
			},
			fields: [
				{
					name: 'Global Activity',
					value:
						`**Total UmUs:** \`${p.global.toFancyNum(rows[0]?.[0]?.total || 0)}\`\n` +
						`**UmU Users:** \`${p.global.toFancyNum(rows[0]?.[0]?.user || 0)}\`\n` +
						`**Animals Caught:** \`${p.global.toFancyNum(totalAnimals)}\``,
					inline: true,
				},
				{
					name: 'Runtime',
					value:
						`**Guilds:** \`${p.global.toFancyNum(info.guilds)}\`\n` +
						`**Users:** \`${p.global.toFancyNum(info.users)}\`\n` +
						`**Ping:** \`${ping}ms\``,
					inline: true,
				},
				{
					name: 'Channel Context',
					value:
						`**Guild ID:** \`${msg.channel.guild.id}\`\n` +
						`**Channel ID:** \`${msg.channel.id}\`\n` +
						`**Disabled:** ${disabledList}`,
					inline: false,
				},
			],
			footer: {
				text: `UmU Bot • Prefix: ${p.config.prefix}`,
				icon_url: client.user?.avatarURL || undefined,
			},
			timestamp: new Date().toISOString(),
		};
		p.send({ embed });
	},
});

function fetchInfo() {
	return new Promise((resolve, reject) => {
		setTimeout(function () {
			request(
				{
					method: 'GET',
					uri: process.env.SHARDER_HOST + '/botinfo',
				},
				(error, res, body) => {
					if (error) {
						reject(error);
						return;
					}
					if (res && res.statusCode == 200) resolve(JSON.parse(body));
					else reject(new Error('Failed to fetch bot info'));
				}
			);
		}, 500);
	});
}
