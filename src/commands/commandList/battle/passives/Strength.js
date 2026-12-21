/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in strength */

module.exports = class Strength extends PassiveInterface {
	init() {
		this.id = 1;
		this.name = 'Strength';
		this.basicDesc = 'Increases your Strength';
		this.emojis = [
			'<:catt:1584596628508246077>',
			'<:uatt:1584597060898791506>',
			'<:ratt:1584596984684355674>',
			'<:eatt:1584596704488063140>',
			'<:matt:1584596918330331136>',
			'<:latt:1584596845664145470>',
			'<:fatt:1584596773643755683>',
		];
		this.statDesc = `Increases your ${WeaponInterface.strEmoji}STR by **?%**`;
		this.qualityList = [[5, 20]];
	}

	alterStats(stats) {
		let bonus = stats.att[0] * (this.stats[0] / 100);
		stats.att[1] += bonus;
	}
};
