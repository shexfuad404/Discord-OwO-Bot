/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class ManaTap extends PassiveInterface {
	init() {
		this.id = 9;
		this.name = 'Mana Tap';
		this.basicDesc = '';
		this.emojis = [
			'<:cmanatap:1584596664776265879>',
			'<:umanatap:1584597094465933374>',
			'<:rmanatap:1584597024236507247>',
			'<:emanatap:1584596738961047663>',
			'<:mmanatap:1584596949322170530>',
			'<:lmanatap:1584596881034445011>',
			'<:fmanatap:1584596809165312142>',
		];
		this.statDesc =
			'All damage you deal replenishes your ' +
			WeaponInterface.wpEmoji +
			'WP for **?%** of the damage dealt!';
		this.qualityList = [[15, 30]];
	}

	postAttack(animal, attackee, totalDamage, type, tags) {
		let logs = new Log();

		let mana = (totalDamage * this.stats[0]) / 100;
		mana = WeaponInterface.replenish(animal, mana, animal, tags);

		logs.push(`[MTAP] ${animal.nickname} replenished ${mana.amount} WP`, mana.logs);
		return logs;
	}
};
