/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in magical resistance*/

module.exports = class MagicalResistance extends PassiveInterface {
	init() {
		this.id = 6;
		this.name = 'Magical Resistance';
		this.basicDesc = 'Increases your Magical Resistance';
		this.emojis = [
			'<:cmr:1584596668052013066>',
			'<:umr:1584597097439830086>',
			'<:rmr:1584597026946031657>',
			'<:emr:1584596741943074966>',
			'<:mmr:1584596952274960404>',
			'<:lmr:1584596884083707924>',
			'<:fmr:1584596812872945774>',
		];
		this.statDesc = `Increases your ${WeaponInterface.mrEmoji}MR by **?%**`;
		this.qualityList = [[15, 35]];
	}

	alterStats(stats) {
		let bonus = stats.mr[0] * (this.stats[0] / 100);
		stats.mr[1] += bonus;
	}
};
