/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Snail extends PassiveInterface {
	init() {
		this.id = 20;
		this.name = 'Snail';
		this.basicDesc = '';
		this.emojis = [
			'<:csnail:1584596686930710619>',
			'<:usnail:1584597118235189310>',
			'<:rsnail:1584597040854335569>',
			'<:esnail:1584596754513395832>',
			'<:msnail:1584596966304911482>',
			'<:lsnail:1584596895991595188>',
			'<:fsnail:1584596824453283912>',
		];
		this.statDesc =
			'Your pet snail fights with you. Whenever you attack an animal, snail will slap a random enemy for **?%** of the damage dealt.';
		this.qualityList = [[5, 15]];
	}

	postAttack(animal, _attackee, damage, type, tags) {
		if (tags.has('snail', animal)) return;
		let logs = new Log();

		let snailDamage = (damage * this.stats[0]) / 100;

		/* Grab an enemy that I'm attacking */
		const allies = tags.getAnimalAllies(animal);
		const enemies = tags.getAnimalEnemies(animal);
		let attacking = WeaponInterface.getAttacking(animal, allies, enemies, { ignoreChoose: true });
		if (!attacking) return;

		const copyTags = tags.copyAdd('snail', animal, {
			me: animal,
			allies: tags.allies,
			enemies: tags.enemies,
		});
		// damage variable already has res applied, no need to recalculate res twice.
		snailDamage = WeaponInterface.inflictDamage(animal, attacking, snailDamage, type, copyTags, {
			bypassRes: true,
		});
		logs.push(
			`[SNAIL] ${animal.nickname}'s pet snail slapped ${attacking.nickname} for ${snailDamage.amount} HP`,
			snailDamage.logs
		);

		return logs;
	}
};
