/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class HealStaff extends WeaponInterface {
	init() {
		this.id = 2;
		this.name = 'Healing Staff';
		this.basicDesc = 'A staff that can heal allies!';
		this.emojis = [
			'<:chealstaff:1584600335866138707>',
			'<:uhealstaff:1584601602050756688>',
			'<:rhealstaff:1584601488921989180>',
			'<:ehealstaff:1584600423665508392>',
			'<:mhealstaff:1584600712862629908>',
			'<:lhealstaff:1584600623351861290>',
			'<:fhealstaff:1584600516153966682>',
		];
		this.pristineEmojis = [
			'<:pchstaff:1584600795960189060>',
			'<:puhstaff:1584601389697470585>',
			'<:prhstaff:1584601270121922570>',
			'<:pehstaff:1584600887962370179>',
			'<:pmhstaff:1584601166141194300>',
			'<:plhstaff:1584601065192689817>',
			'<:pfhstaff:1584600978303221780>',
		];
		this.defaultEmoji = '<:healstaff:1584600583011311728>';
		this.statDesc = `Heals **?%** of your ${WeaponInterface.magEmoji}MAG to the lowest health ally. This weapon can overheal up to 50% of max ${WeaponInterface.hpEmoji}HP.`;
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[100, 150]];
		this.manaRange = [225, 150];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* Grab lowest hp */
		let lowest = WeaponInterface.getLowestHp(team);
		if (!lowest || WeaponInterface.isMaxHp(lowest, { overheal: true }))
			return this.attackPhysical(me, team, enemy);

		/* Calculate heal */
		let heal = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[HSTAFF] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Heal ally */
		heal = WeaponInterface.heal(
			lowest,
			heal,
			me,
			{
				me,
				allies: team,
				enemies: enemy,
			},
			{ overheal: true }
		);
		logs.push(`[HSTAFF] ${me.nickname} healed ${lowest.nickname} for ${heal.amount} HP`, heal.logs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
