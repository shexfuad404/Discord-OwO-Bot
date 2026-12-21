/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');

module.exports = new CommandInterface({
	alias: ['guildlink'],

	args: '',

	desc: 'Come join our guild! You might be awarded with special gifts once in awhile!',

	example: [],

	related: ['umu link'],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['utility'],

	cooldown: 5000,
	half: 100,
	six: 500,

	execute: function (p) {
		let text =
			'**<:owo_3350:1584600276361416795> |** Come join our discord to ask for help or just have fun!\n';
		text += '**<:blank:1584595081044689029> |** ' + p.config.guildlink;
		p.send(text);
	},
});
