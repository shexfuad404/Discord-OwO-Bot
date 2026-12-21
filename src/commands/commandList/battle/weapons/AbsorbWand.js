/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class AbsorbWand extends WeaponInterface {
	init() {
		this.id = 9;
		this.name = 'Wand of Absorption';
		this.basicDesc = '';
		this.emojis = [
			'<:cawand:1584600304765374546>',
			'<:uawand:1584601567418519684>',
			'<:rawand:1584601454771966114>',
			'<:eawand:1584600396620365975>',
			'<:mawand:1584600681782976673>',
			'<:lawand:1584600590200086729>',
			'<:fawand:1584600482385629184>',
		];
		this.pristineEmojis = [
			'<:pcawand:1584600771146686645>',
			'<:puawand:1584601358294585525>',
			'<:prawand:1584601235464650753>',
			'<:peawand:1584600861622141038>',
			'<:pmawand:1584601128362844230>',
			'<:plawand:1584601037233455125>',
			'<:pfawand:1584600951484842146>',
		];
		this.defaultEmoji = '<:awand:1584600292341719060>';
		this.statDesc =
			'Deal **?%** of your ' +
			WeaponInterface.magEmoji +
			'MAG to a random enemy and transfer their ' +
			WeaponInterface.wpEmoji +
			'WP to an ally equal to **?%** of the damage done';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [
			[80, 100],
			[20, 40],
		];
		this.manaRange = [250, 150];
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
		manaLogs.push(`[AWAND] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Grab an enemy that I'm attacking */
		let attacking = WeaponInterface.getAttacking(me, team, enemy);
		if (!attacking) return;

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.MAGICAL, {
			me,
			allies: team,
			enemies: enemy,
		});

		/* Steal WP */
		let stole = (damage.amount * this.stats[1]) / 100;
		if (stole > attacking.stats.wp[0]) stole = attacking.stats.wp[0];
		attacking.stats.wp[0] -= stole;

		/* Give to lowest ally */
		let lowestWp = WeaponInterface.getLowestWp(team);
		let replenishLogs;
		if (lowestWp)
			replenishLogs = WeaponInterface.replenish(lowestWp, stole, me, {
				me,
				allies: team,
				enemies: enemy,
			});

		/* Add everything to logs */
		if (!lowestWp || !replenishLogs)
			logs.push(`[AWAND] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP`);
		else
			logs.push(
				`[AWAND] ${me.nickname} damaged ${attacking.nickname} for ${
					damage.amount
				} HP and transfered ${Math.round(stole)} WP to ${lowestWp.nickname}`
			);
		logs.addSubLogs(damage.logs);
		if (replenishLogs) logs.addSubLogs(replenishLogs.logs);
		logs.addSubLogs(manaLogs);

		return logs;
	}
};
