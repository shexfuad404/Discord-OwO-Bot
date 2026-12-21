/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in hp*/

module.exports = class HealthPoint extends PassiveInterface {
	init() {
		this.id = 3;
		this.name = 'Health Point';
		this.basicDesc = 'Increases your Health Points';
		this.emojis = [
			'<:chp:1584596644383563836>',
			'<:uhp:1584597076657049650>',
			'<:rhp:1584597001452912652>',
			'<:ehp:1584596720820555967>',
			'<:mhp:1584596932880240731>',
			'<:lhp:1584596860805320794>',
			'<:fhp:1584596790655844412>',
		];
		this.statDesc = `Increases your ${WeaponInterface.hpEmoji}HP by **?%**`;
		this.qualityList = [[5, 20]];
	}

	alterStats(stats) {
		let bonus = stats.hp[1] * (this.stats[0] / 100);
		stats.hp[3] += bonus;
	}
};
