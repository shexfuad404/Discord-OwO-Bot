/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Sprout extends PassiveInterface {
	init() {
		this.id = 17;
		this.name = 'Sprout';
		this.basicDesc = '';
		this.emojis = [
			'<:csprout:1584596689598025881>',
			'<:usprout:1584597121972310186>',
			'<:rsprout:1584597044088143873>',
			'<:esprout:1584596757927567510>',
			'<:msprout:1584596969161228361>',
			'<:lsprout:1584596899053179074>',
			'<:fsprout:1584596827561402488>',
		];
		this.statDesc = 'Increase all incoming healing by **?%**';
		this.qualityList = [[20, 40]];
	}

	healed(animal, healer, amount, _tag) {
		let logs = new Log();

		// Bonus heals
		let bonus = amount[0] * (this.stats[0] / 100);
		amount[1] += bonus;

		logs.push(`[SPRT] ${animal.nickname} gained an additional ${Math.round(bonus)} HP`);

		return logs;
	}
};
