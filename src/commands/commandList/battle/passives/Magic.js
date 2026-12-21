/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in magic*/

module.exports = class Magic extends PassiveInterface {
	init() {
		this.id = 2;
		this.name = 'Magic';
		this.basicDesc = 'Increases your Magic';
		this.emojis = [
			'<:cmag:1584596656077410405>',
			'<:umag:1584597091475390586>',
			'<:rmag:1584597020855894179>',
			'<:emag:1584596733621698691>',
			'<:mmag:1584596946205544540>',
			'<:lmag:1584596878215880855>',
			'<:fmag:1584596805558079621>',
		];
		this.statDesc = `Increases your ${WeaponInterface.magEmoji}MAG by **?%**`;
		this.qualityList = [[5, 20]];
	}

	alterStats(stats) {
		let bonus = stats.mag[0] * (this.stats[0] / 100);
		stats.mag[1] += bonus;
	}
};
