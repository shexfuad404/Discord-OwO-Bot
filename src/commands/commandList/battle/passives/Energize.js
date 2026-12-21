/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Energize extends PassiveInterface {
	init() {
		this.id = 16;
		this.name = 'Energize';
		this.basicDesc = '';
		this.emojis = [
			'<:cwgen:1584596695273177118>',
			'<:uwgen:1584597131111567461>',
			'<:rwgen:1584597049838538813>',
			'<:ewgen:1584596764206309559>',
			'<:mwgen:1584596975301693460>',
			'<:lwgen:1584596907395911690>',
			'<:fwgen:1584596836784808066>',
		];
		this.statDesc = `Replenish **?** ${WeaponInterface.wpEmoji}WP after every turn`;
		this.qualityList = [[20, 40]];
	}

	postTurn(animal, ally, enemy, _action) {
		if (animal.stats.hp[0] <= 0) return;

		if (animal.stats.wp[0] >= animal.stats.wp[1] + animal.stats.wp[3]) return;

		let logs = new Log();
		let replenish = this.stats[0];
		replenish = WeaponInterface.replenish(animal, replenish, animal, {
			me: animal,
			allies: ally,
			enemies: enemy,
		});
		logs.push(`[ENERG] ${animal.nickname} replenished ${replenish.amount} WP`, replenish.logs);

		return logs;
	}
};
