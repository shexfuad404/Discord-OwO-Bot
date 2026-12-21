/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class PDagger extends WeaponInterface {
	init() {
		this.id = 8;
		this.name = 'Poison Dagger';
		this.basicDesc = '';
		this.emojis = [
			'<:cpdagger:1584600350839799959>',
			'<:updagger:1584601618899275980>',
			'<:rpdagger:1584601508236763217>',
			'<:epdagger:1584600443621875742>',
			'<:mpdagger:1584600727077261483>',
			'<:lpdagger:1584600638401159218>',
			'<:fpdagger:1584600533182845038>',
		];
		this.pristineEmojis = [
			'<:pcpdag:1584600814805057649>',
			'<:pupdag:1584601408995598346>',
			'<:prpdag:1584601286530306159>',
			'<:pepdag:1584600908761665636>',
			'<:pmpdag:1584601180024344677>',
			'<:plpdag:1584601080946499625>',
			'<:pfpdag:1584600995579568290>',
		];
		this.defaultEmoji = '<:pdagger:1584600854512664636>';
		this.statDesc =
			'Deals **?%** of your ' +
			WeaponInterface.strEmoji +
			' STR to a random enemy and applies **poison** for 3 turns';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[70, 100]];
		this.manaRange = [200, 100];
		this.buffList = [2];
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
		manaLogs.push(`[PDAG] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, this.stats[0] / 100);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.PHYSICAL, {
			me,
			allies: team,
			enemies: enemy,
		});
		let buff = this.getBuffs(me)[0];
		buff.attemptBind(attacking, 3, { me, allies: team, enemies: enemy });
		logs.push(
			`[PDAG] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP and applied poison`,
			damage.logs
		);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
