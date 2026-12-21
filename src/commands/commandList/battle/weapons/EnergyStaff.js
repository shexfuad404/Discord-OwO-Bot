/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class EnergyStaff extends WeaponInterface {
	init() {
		this.id = 11;
		this.name = 'Energy Staff';
		this.basicDesc = '';
		this.emojis = [
			'<:cestaff:1584600315175501884>',
			'<:uestaff:1584601578483097784>',
			'<:restaff:1584601469565276272>',
			'<:eestaff:1584600406011551866>',
			'<:mestaff:1584600692864196739>',
			'<:lestaff:1584600603403755690>',
			'<:festaff:1584600493286490142>',
		];
		this.pristineEmojis = [
			'<:pcestaff:1584600781309485117>',
			'<:puestaff:1584601369598234784>',
			'<:prestaff:1584601247724478495>',
			'<:peestaff:1584600871998591098>',
			'<:pmestaff:1584601146532700210>',
			'<:plestaff:1584601050302775416>',
			'<:pfestaff:1584600962968850587>',
		];
		this.defaultEmoji = '<:estaff:1584600463121322156>';
		this.statDesc =
			'Sends a wave of energy and deals **?%** of your ' +
			WeaponInterface.magEmoji +
			'MAG to all opponents';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[35, 65]];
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
		manaLogs.push(`[ESTAFF] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* Deal damage to all opponents*/
		let logText = `[ESTAFF] ${me.nickname} damaged `;
		let subLogs = new Logs();
		for (let i = 0; i < enemy.length; i++) {
			if (enemy[i].stats.hp[0] > 0) {
				let dmg = WeaponInterface.inflictDamage(me, enemy[i], damage, WeaponInterface.MAGICAL, {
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
