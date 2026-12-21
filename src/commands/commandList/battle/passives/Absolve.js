/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const WeaponInterface = require('../WeaponInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Absolve extends PassiveInterface {
	init() {
		this.id = 10;
		this.name = 'Absolve';
		this.basicDesc = '';
		this.emojis = [
			'<:cabsolve:1584596622355071127>',
			'<:uabsolve:1584597057459453973>',
			'<:rabsolve:1584596981739683981>',
			'<:eabsolve:1584596701593997382>',
			'<:mabsolve:1584596913196376114>',
			'<:labsolve:1584596842912546838>',
			'<:fabsolve:1584596770858475561>',
		];
		this.statDesc = `When healed, deal **?%** of the healed amount to a random enemy as ${WeaponInterface.magEmoji}MAG damage`;
		this.qualityList = [[60, 80]];
	}

	postHealed(animal, healer, amount, tags) {
		if (tags.has('absolve', animal)) return;
		let totalDamage = (amount.reduce((a, b) => a + b, 0) * this.stats[0]) / 100;
		if (totalDamage < 1) return;

		let logs = new Log();

		/* Grab an enemy that I'm attacking */
		const enemies = tags.getAnimalEnemies(animal);
		const allies = tags.getAnimalAllies(animal);
		let attacking = WeaponInterface.getAttacking(animal, allies, enemies, { ignoreChoose: true });
		if (!attacking) return;

		const tagsCopy = tags.copyAdd('absolve', animal);
		let dmg = WeaponInterface.inflictDamage(
			animal,
			attacking,
			totalDamage,
			WeaponInterface.MAGICAL,
			tagsCopy
		);

		logs.push(
			`[ABSV] ${animal.nickname} damaged ${attacking.nickname} for ${dmg.amount} HP`,
			dmg.logs
		);

		return logs;
	}
};
