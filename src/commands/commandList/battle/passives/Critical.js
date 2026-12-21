/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');
const Log = require('../util/logUtil.js');

module.exports = class Critical extends PassiveInterface {
	init() {
		this.id = 12;
		this.name = 'Critical';
		this.basicDesc = '';
		this.emojis = [
			'<:ccritical:1584596632505425990>',
			'<:ucritical:1584597064137048214>',
			'<:rcritical:1584596987326627933>',
			'<:ecritical:1584596707684122646>',
			'<:mcritical:1584596920901566572>',
			'<:lcritical:1584596849191551056>',
			'<:fcritical:1584596777171034213>',
		];
		this.statDesc =
			'Every attack has a **?%** chance to deal **?%** more damage. This can apply to heals.';
		this.qualityList = [
			[10, 30],
			[25, 50],
		];
	}

	attack(animal, attackee, damage, _type, _tags) {
		if (Math.random() * 100 > this.stats[0]) return;

		let logs = new Log();

		let extraDamage = (damage[0] * this.stats[1]) / 100;
		damage[1] += extraDamage;

		logs.push(`[CRIT] ${animal.nickname} dealt ${Math.round(extraDamage)} extra damage`);
		return logs;
	}

	heal(animal, healer, amount, _tag) {
		if (Math.random() * 100 > this.stats[0]) return;

		let logs = new Log();

		let extraHeal = (amount[0] * this.stats[1]) / 100;
		amount[1] += extraHeal;

		logs.push(`[CRIT] ${animal.nickname} healed ${Math.round(extraHeal)} extra health`);
		return logs;
	}
};
