/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class ResurrectionStaff extends WeaponInterface {
	init() {
		this.id = 14;
		this.name = 'Resurrection Staff';
		this.basicDesc = '';
		this.emojis = [
			'<:crstaff:1584600358997463040>',
			'<:urstaff:1584601626826768384>',
			'<:rrstaff:1584601515727790170>',
			'<:erstaff:1584600449527578756>',
			'<:mrstaff:1584600733699940492>',
			'<:lrstaff:1584600644818444291>',
			'<:frstaff:1584600542666035250>',
		];
		this.pristineEmojis = [
			'<:pcrstaff:1584600822036037764>',
			'<:purstaff:1584601419829485709>',
			'<:prrstaff:1584601303928279293>',
			'<:perstaff:1584600918026879088>',
			'<:pmrstaff:1584601190354653339>',
			'<:plrstaff:1584601089012146338>',
			'<:pfrstaff:1584601002357563542>',
		];
		this.defaultEmoji = '<:rstaff:1584601532916039854>';
		this.statDesc =
			'Revive a dead ally and heal them for **?%** of your ' + WeaponInterface.magEmoji + 'MAG';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[50, 80]];
		this.manaRange = [400, 300];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* Grab lowest wp */
		let dead = WeaponInterface.getDead(team);
		if (!dead) return this.attackPhysical(me, team, enemy);

		/* Calculate heal */
		let heal = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[RSTAFF] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* revive ally */
		dead.stats.hp[0] = 0;
		heal = WeaponInterface.heal(dead, heal, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		logs.push(`[RSTAFF] ${me.nickname} revived ${dead.nickname} with ${heal.amount} HP`, heal.logs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
