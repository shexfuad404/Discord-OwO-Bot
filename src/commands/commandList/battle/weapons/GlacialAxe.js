/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class GlacialAxe extends WeaponInterface {
	init() {
		this.id = 15;
		this.name = 'Glacial Axe';
		this.basicDesc = '';
		this.emojis = [
			'<:cgaxe:1584600326634471424>',
			'<:ugaxe:1584601594559729865>',
			'<:rgaxe:1584601480537833564>',
			'<:egaxe:1584600416635593036>',
			'<:mgaxe:1584600703408676884>',
			'<:lgaxe:1584600614313263125>',
			'<:fgaxe:1584600508079935619>',
		];
		this.pristineEmojis = [
			'<:pcgaxe:1584600792386769096>',
			'<:pugaxe:1584601382139207680>',
			'<:prgaxe:1584601265940471808>',
			'<:pegaxe:1584600883671597168>',
			'<:pmgaxe:1584601162152153098>',
			'<:plgaxe:1584601061405237249>',
			'<:pfgaxe:1584600974616432781>',
		];
		this.defaultEmoji = '<:gaxe:1584600576350617643>';
		this.statDesc =
			'Deals **?%** of your ' +
			WeaponInterface.strEmoji +
			'STR to a random opponent and apply **Freeze** for 2 turns';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[20, 40]];
		this.manaRange = [280, 180];
		this.buffList = [5];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		/* Grab an enemy that I'm attacking */
		let attacking = WeaponInterface.getAttacking(me, team, enemy, {
			excludeBuff: [this.buffList[0]],
		});
		if (!attacking) return;

		if (attacking.buffs.findIndex((buff) => buff.id === this.buffList[0]) >= 0)
			return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[GAXE] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, this.stats[0] / 100);

		/* Deal damage and freeze*/
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.PHYSICAL, {
			me,
			allies: team,
			enemies: enemy,
		});
		let buff = this.getBuffs(me)[0];
		let buffLogs = buff.attemptBind(attacking, 2, {
			me,
			allies: team,
			enemies: enemy,
		});
		logs.push(
			`[GAXE] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP and applied freeze`,
			damage.logs
		);
		logs.addSubLogs(buffLogs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
