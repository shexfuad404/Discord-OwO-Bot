/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Safeguard extends PassiveInterface {
	init() {
		this.id = 11;
		this.name = 'Safeguard';
		this.basicDesc = '';
		this.emojis = [
			'<:csafeguard:1584596683680129105>',
			'<:usafeguard:1584597115022213190>',
			'<:rsafeguard:1584597036681003179>',
			'<:esafeguard:1584596750574944397>',
			'<:msafeguard:1584596963356311673>',
			'<:lsafeguard:1584596893005254808>',
			'<:fsafeguard:1584596821421068400>',
		];
		this.statDesc = `Negate **?**% of the damage dealt to you with ${WeaponInterface.wpEmoji}WP`;
		this.qualityList = [[20, 40]];
	}

	attacked(animal, attacker, damage, type, tags) {
		if (tags.has('safeguard', animal)) return;

		let negate = (damage[0] * this.stats[0]) / 100;

		/* check if we have enough mana */
		if (animal.stats.wp[0] < negate) negate = animal.stats.wp[0];
		if (negate <= 0) return;

		let logs = new Log();

		const tagsCopy = tags.copyAdd('safeguard', animal);
		let mana = WeaponInterface.useMana(animal, negate, animal, tagsCopy);
		damage[1] -= mana.amount;

		logs.push(`[SGUARD] ${animal.nickname} used mana to negate ${mana.amount} damage`, mana.logs);

		return logs;
	}
};
