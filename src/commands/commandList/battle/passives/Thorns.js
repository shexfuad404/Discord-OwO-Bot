/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

/* +[10~25%] thorns*/

module.exports = class Thorns extends PassiveInterface {
	init() {
		this.id = 8;
		this.name = 'Thorns';
		this.basicDesc = 'Reflect a percent of the damage dealt to you!';
		this.emojis = [
			'<:cthorns:1584596692278186056>',
			'<:uthorns:1584597124945813564>',
			'<:rthorns:1584597046558597244>',
			'<:ethorns:1584596760993599700>',
			'<:mthorns:1584596972550230147>',
			'<:lthorns:1584596902278725764>',
			'<:fthorns:1584596830484701287>',
		];
		this.statDesc = 'Reflect **?**% of the damage dealt to you as true damage';
		this.qualityList = [[15, 35]];
	}

	postAttacked(animal, attacker, totalDamage, type, tags) {
		/* Ignore if tags.thorns flag is true */
		if (tags.has('thorns', animal)) return;
		if (animal.stats.hp[0] <= 0) return;
		let damage = (totalDamage * this.stats[0]) / 100;
		if (damage < 1) return;

		let logs = new Log();

		const tagsCopy = tags.copyAdd('thorns', animal);
		let dmg = WeaponInterface.inflictDamage(
			animal,
			attacker,
			damage,
			WeaponInterface.TRUE,
			tagsCopy
		);

		logs.push(
			`[THORNS] ${animal.nickname} damaged ${attacker.nickname} for ${dmg.amount} HP`,
			dmg.logs
		);

		return logs;
	}
};
