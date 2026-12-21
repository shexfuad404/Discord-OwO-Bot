/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Regeneration extends PassiveInterface {
	init() {
		this.id = 15;
		this.name = 'Regeneration';
		this.basicDesc = '';
		this.emojis = [
			'<:chgen:1584596641422254161>',
			'<:uhgen:1584597073733353533>',
			'<:rhgen:1584596998747590756>',
			'<:ehgen:1584596717947592804>',
			'<:mhgen:1584596930015526962>',
			'<:lhgen:1584596857907314698>',
			'<:fhgen:1584596787090690108>',
		];
		this.statDesc = 'Heal **?%** of your max ' + WeaponInterface.hpEmoji + 'HP after every turn';
		this.qualityList = [[5, 10]];
	}

	postTurn(animal, ally, enemy, _action) {
		if (animal.stats.hp[0] <= 0) return;

		let logs = new Log();
		let heal = (animal.stats.hp[1] + animal.stats.hp[3]) * (this.stats[0] / 100);
		heal = WeaponInterface.heal(animal, heal, animal, {
			me: animal,
			allies: ally,
			enemies: enemy,
		});
		logs.push(`[REGEN] ${animal.nickname} heals for ${heal.amount} HP`, heal.logs);

		return logs;
	}
};
