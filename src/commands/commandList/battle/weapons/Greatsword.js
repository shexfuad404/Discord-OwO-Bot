/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class GreatSword extends WeaponInterface {
	init() {
		this.id = 1;
		this.name = 'Great Sword';
		this.basicDesc = 'A great sword that can slash a wide range of opponents';
		this.emojis = [
			'<:cgreatsword:1584600330816069682>',
			'<:ugreatsword:1584601598355837019>',
			'<:rgreatsword:1584601485248045120>',
			'<:egreatsword:1584600420083441795>',
			'<:mgreatsword:1584600709771296958>',
			'<:lgreatsword:1584600619723788308>',
			'<:fgreatsword:1584600512400199720>',
		];
		this.pristineEmojis = [
			'<:pcsword:1584600836833804312>',
			'<:pusword:1584601435574640752>',
			'<:prsword:1584601318675189902>',
			'<:pesword:1584600933092818975>',
			'<:pmsword:1584601219794473043>',
			'<:plsword:1584601106145607781>',
			'<:pfsword:1584601018300366970>',
		];
		this.defaultEmoji = '<:greatsword:1584600579940946031>';
		this.statDesc = 'Deals **?%** of your ' + WeaponInterface.strEmoji + 'STR to all opponents';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[35, 55]];
		this.manaRange = [200, 100];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[GSWORD] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, this.stats[0] / 100);

		/* Deal damage to all opponents*/
		let logText = `[GSWORD] ${me.nickname} damaged `;
		let subLogs = new Logs();
		for (let i = 0; i < enemy.length; i++) {
			if (enemy[i].stats.hp[0] > 0) {
				let dmg = WeaponInterface.inflictDamage(me, enemy[i], damage, WeaponInterface.PHYSICAL, {
					me,
					allies: team,
					enemies: enemy,
				});
				logText += `${enemy[i].nickname} -${dmg.amount} | `;
				subLogs.push(dmg.logs);
			}
		}
		logText = logText.slice(0, -2) + 'HP';

		logs.push(logText, subLogs);
		logs.addSubLogs(manaLogs);

		return logs;
	}
};
