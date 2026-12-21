/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class ArcaneScepter extends WeaponInterface {
	init() {
		this.id = 13;
		this.name = 'Arcane Scepter';
		this.basicDesc = '';
		this.emojis = [
			'<:cascept:1584600300927582211>',
			'<:uascept:1584601564214075443>',
			'<:rascept:1584601450724728893>',
			'<:eascept:1584600393675968602>',
			'<:mascept:1584600677986869268>',
			'<:lascept:1584600586685517844>',
			'<:fascept:1584600478602371082>',
		];
		this.pristineEmojis = [
			'<:pcascept:1584600767392645202>',
			'<:puascept:1584601354226106511>',
			'<:puascept:1584601354226106511>',
			'<:peascept:1584600858354782249>',
			'<:pmascept:1584601125204529312>',
			'<:plascept:1584601032917516288>',
			'<:pfascept:1584600947575885954>',
		];
		this.defaultEmoji = '<:ascept:1584600288768041022>';
		this.statDesc = `Replenish **?%** of your ${WeaponInterface.magEmoji}MAG as ${WeaponInterface.wpEmoji}WP to an ally with the lowest ${WeaponInterface.wpEmoji}WP. This weapon can overreplenish up to 50% of max ${WeaponInterface.wpEmoji}WP.`;
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[40, 70]];
		this.manaRange = [200, 125];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* Grab lowest wp */
		let lowest = undefined;
		for (let i = 0; i < team.length; i++) {
			if (team[i].stats.hp[0] > 0 && team[i] != me) {
				if (
					!lowest ||
					lowest.stats.wp[0] / (lowest.stats.wp[1] + lowest.stats.wp[3]) >
						team[i].stats.wp[0] / (team[i].stats.wp[1] + team[i].stats.wp[3])
				)
					lowest = team[i];
			}
		}
		if (!lowest || WeaponInterface.isMaxWp(lowest, { overreplenish: true }))
			return this.attackPhysical(me, team, enemy);

		/* Calculate replenish */
		let replenish = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[ASCEPT] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* replenish ally */
		replenish = WeaponInterface.replenish(
			lowest,
			replenish,
			me,
			{
				me,
				allies: team,
				enemies: enemy,
			},
			{ overreplenish: true }
		);
		logs.push(
			`[ASCEPT] ${me.nickname} replenished ${replenish.amount} WP to ${lowest.nickname}`,
			replenish.logs
		);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
