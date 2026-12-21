/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class Bow extends WeaponInterface {
	init() {
		this.id = 3;
		this.name = 'Bow';
		this.basicDesc = 'An accurate bow that will deal alot of damage to a single opponent';
		this.emojis = [
			'<:cbow:1584600308280197372>',
			'<:ubow:1584601571155779734>',
			'<:rbow:1584601458257690675>',
			'<:ebow:1584600399585738833>',
			'<:mbow:1584600686325145642>',
			'<:lbow:1584600593895391262>',
			'<:fbow:1584600485481160854>',
		];
		this.pristineEmojis = [
			'<:pcbow:1584600774309318800>',
			'<:pubow:1584601361985704058>',
			'<:prbow:1584601239533125805>',
			'<:pebow:1584600864977592360>',
			'<:pmbow:1584601131408162826>',
			'<:plbow:1584601042736124126>',
			'<:pfbow:1584600955666563225>',
		];
		this.defaultEmoji = '<:bow:1584600297634926632>';
		this.statDesc = 'Deals **?%** of your ' + WeaponInterface.strEmoji + 'STR to a random opponent';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[110, 160]];
		this.manaRange = [220, 120];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		/* Grab an enemy that I'm attacking */
		let attacking = WeaponInterface.getAttacking(me, team, enemy);
		if (!attacking) return;

		let logs = new Logs();

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[BOW] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, this.stats[0] / 100);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.PHYSICAL, {
			me,
			allies: team,
			enemies: enemy,
		});
		logs.push(
			`[BOW] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP`,
			damage.logs
		);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
