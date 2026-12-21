/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class FStaff extends WeaponInterface {
	init() {
		this.id = 10;
		this.name = 'Flame Staff';
		this.basicDesc = '';
		this.emojis = [
			'<:cfstaff:1584600322326921246>',
			'<:ufstaff:1584601589623161015>',
			'<:rfstaff:1584601476947255409>',
			'<:efstaff:1584600413338861720>',
			'<:mfstaff:1584600700380250122>',
			'<:lfstaff:1584600610525810742>',
			'<:ffstaff:1584600504267182141>',
		];
		this.pristineEmojis = [
			'<:pcfstaff:1584600788792119416>',
			'<:pufstaff:1584601378188173413>',
			'<:prfstaff:1584601254342955174>',
			'<:pefstaff:1584600879103746108>',
			'<:pmfstaff:1584601158205440072>',
			'<:plfstaff:1584601057680425051>',
			'<:pffstaff:1584600970451619873>',
		];
		this.defaultEmoji = '<:fstaff:1584600556863889408>';
		this.statDesc =
			'Deals **?%** of your ' +
			WeaponInterface.magEmoji +
			' MAG to a random enemy and applies **flame** for 3 turns';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[75, 95]];
		this.manaRange = [200, 100];
		this.buffList = [3];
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
		manaLogs.push(`[FSTAFF] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.mag, this.stats[0] / 100);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.MAGICAL, {
			me,
			allies: team,
			enemies: enemy,
		});
		let buff = this.getBuffs(me)[0];
		let buffLogs = buff.attemptBind(attacking, 3, {
			me,
			allies: team,
			enemies: enemy,
		});
		logs.push(
			`[FSTAFF] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP and applied flame`,
			damage.logs
		);
		logs.addSubLogs(buffLogs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
