/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const levels = require('../utils/levels.js');
/* eslint-disable-next-line */
const blacklist = require('../utils/blacklist.js');
const survey = require('../utils/survey.js');

// Fired when a message is created
exports.handle = async function (msg, raw) {
	if (!msg || !msg.author) return;
	if (this.optOut[msg.author.id]) return;
	if (this.pause) return;

	// Ignore bots
	if (msg.author.bot) {
		return;
	} else if (await this.command.executeAdmin(msg, raw)) {
		return;
	} else if (!msg.channel.guild) {
		// Allow prefix commands in DMs too
		if (msg.content && msg.content.trim()) {
			await this.command.execute(msg, raw);
		}
		if (await this.macro.verify(msg, (msg.content || '').trim())) {
			survey.handle.bind(this)(msg);
		}
	} else {
		await this.command.execute(msg, raw);
		levels.giveXP(msg);
	}
};
