/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');

/* +[5~20%] increase in wp*/

module.exports = class WeaponPoint extends PassiveInterface {
	init() {
		this.id = 4;
		this.name = 'Weapon Point';
		this.basicDesc = 'Increases your Weapon Points';
		this.emojis = [
			'<:cwp:1584596698393743390>',
			'<:uwp:1584597133925941449>',
			'<:rwp:1584597052648726630>',
			'<:ewp:1584596766987133039>',
			'<:mwp:1584596978816258048>',
			'<:lwp:1584596910348435548>',
			'<:fwp:1584596839930265722>',
		];
		this.statDesc = `Increases your ${WeaponInterface.wpEmoji}WP by **?%**`;
		this.qualityList = [[10, 30]];
	}

	alterStats(stats) {
		let bonus = stats.wp[1] * (this.stats[0] / 100);
		stats.wp[3] += bonus;
	}
};
