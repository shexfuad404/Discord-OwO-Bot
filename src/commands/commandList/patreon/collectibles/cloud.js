/*
 * UmU Bot for Discord
 * Copyright (C) 2022 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const Collectible = require('./CollectibleInterface.js');

class Cloud extends Collectible {
	constructor() {
		super();

		this.key = 'cloud';
		this.emoji = '<:cloud:1584599315039522938>';
		this.owners = ['692146302284202134', '460987842961866762'];
		this.fullControl = true;
		this.ownerOnly = true;
		this.giveAmount = 1;
		this.description =
			"Soft mist of cotton gentle and sweet,  combine me with thunder and I'll be your worst nightmare.";
		this.displayMsg =
			'?emoji? **| ?user?**, your sky has **?count?** fluffy clouds ?emoji?' +
			'\n?mergeEmoji? **|** You’ve had **?mergeCount?** storms come your way! <:thunder:1584600109746753626>';
		this.brokeMsg = ', you do not have any clouds to give! >:c';
		this.giveMsg = '?emoji? **| ?receiver?**, have this soft fluffy ?emoji? cloud';

		this.failChance = 0.2;
		this.failMsg =
			'<:thunder:1584600109746753626> **|** Oh no **?receiver?**! You have been struck by <:thunder:1584600109746753626> thunder!';

		this.hasManualMerge = true;
		this.manualMergeData = 'cloud_storm';
		this.manualMergeCommands = [];
		this.mergeNeeded = 1;
		this.mergeEmoji = '<:storm:1584600066860253354>';
		this.mergeMsg = '';

		this.init();
	}

	async getFailMsg(p, user) {
		let count = (await p.redis.hget(`data_${user.id}`, this.data)) || 0;
		if (count <= 0) {
			return super.getFailMsg(p, user);
		}
		await p.redis.hincrby(`data_${user.id}`, this.data, -1);
		await p.redis.hincrby(`data_${user.id}`, this.manualMergeData, 1);
		const msg =
			this.failMsg +
			'\n<:storm:1584600066860253354> **|** You now have **1** storm coming your way!';
		return super.getFailMsg(p, user, msg);
	}
}

module.exports = new Cloud();
