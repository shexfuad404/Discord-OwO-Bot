/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class CullingScythe extends WeaponInterface {
	init() {
		this.id = 17;
		this.name = 'Culling Scythe';
		this.basicDesc = '';
		this.emojis = [
			'<:csythe:1584600380283687105>',
			'<:usythe:1584601644493050017>',
			'<:rsythe:1584601535915229387>',
			'<:esythe:1584600466002546718>',
			'<:msythe:1584600746928644127>',
			'<:lsythe:1584600666247139399>',
			'<:fsythe:1584600560420790454>',
		];
		this.pristineEmojis = [
			'<:pcsythe:1584600840688238733>',
			'<:pusythe:1584601439173349436>',
			'<:prsythe:1584601337788764210>',
			'<:pesythe:1584600936788136161>',
			'<:pmsythe:1584601224471126148>',
			'<:plsythe:1584601114685481021>',
			'<:pfsythe:1584601022150606868>',
		];
		this.defaultEmoji = '<:sythe:1584601560493850695>';
		this.statDesc =
			'Deals **?%** of your ' +
			WeaponInterface.strEmoji +
			' STR to a random enemy and applies **Mortality** for 2 turns';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[70, 100]];
		this.manaRange = [200, 100];
		this.buffList = [9];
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
		manaLogs.push(`[CSYTH] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, this.stats[0] / 100);

		/* Deal damage */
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
			`[CSYTH] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP and applied Mortality`,
			damage.logs
		);
		logs.addSubLogs(buffLogs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
