/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in physical resistance*/

module.exports = class PhysicalResistance extends PassiveInterface {
	init() {
		this.id = 5;
		this.name = 'Physical Resistance';
		this.basicDesc = 'Increases your Physical Resistance';
		this.emojis = [
			'<:cpr:1584596674246877266>',
			'<:upr:1584597105488691423>',
			'<:rpr:1584597029479260196>',
			'<:epr:1584596744853913722>',
			'<:mpr:1584596956641239061>',
			'<:lpr:1584596887321841788>',
			'<:fpr:1584596815884451971>',
		];
		this.statDesc = `Increases your ${WeaponInterface.prEmoji}PR by **?%**`;
		this.qualityList = [[15, 35]];
	}

	alterStats(stats) {
		let bonus = stats.pr[0] * (this.stats[0] / 100);
		stats.pr[1] += bonus;
	}
};
