/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');

module.exports = new CommandInterface({
	alias: ['invite', 'link'],

	args: '',

	desc: 'Invite UmU Bot to another Discord server!',

	example: [],

	related: ['umu guildlink'],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['utility'],

	cooldown: 5000,
	half: 100,
	six: 500,

	execute: async function (p) {
		const link = p.config.invitelink;
		const embed = {
			title: 'Invite UmU Bot to your server',
			description: `[Click here to add **UmU Bot**](${link}) and start using \`${p.config.prefix} help\`!`,
			url: link,
			color: p.config.embed_color,
			thumbnail: p.client.user?.avatarURL ? { url: p.client.user.avatarURL } : undefined,
			footer: {
				text: 'UmU Bot',
				icon_url: p.client.user?.avatarURL || undefined,
			},
			timestamp: new Date().toISOString(),
		};
		p.send({ embed });
	},
});
