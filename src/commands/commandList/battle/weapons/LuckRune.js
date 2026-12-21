/*
 * UmU Bot for Discord
 * Copyright (C) 2024 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class LuckRune extends WeaponInterface {
	init() {
		this.id = 22;
		this.disabled = true;
		this.name = 'Rune of Luck';
		this.basicDesc = '';
		this.emojis = [
			'<:clrune:1584600340760895658>',
			'<:ulrune:1584601605595078837>',
			'<:rlrune:1584601497671565514>',
			'<:elrune:1584600433005957350>',
			'<:mlrune:1584600715551187049>',
			'<:llrune:1584600626556313692>',
			'<:flrune:1584600522076327956>',
		];
		this.pristineEmojis = [
			'<:pclrune:1584600802725601341>',
			'<:pulrune:1584601397628895374>',
			'<:prlrune:1584601273867440238>',
			'<:pelrune:1584600892844544051>',
			'<:pmlrune:1584601170012414074>',
			'<:pllrune:1584601069604839524>',
			'<:pflrune:1584600982061580419>',
		];
		this.defaultEmoji = '<:lrune_8795:1584600648861880501>';
		this.statDesc =
			'Punches a random enemy 5 times. Each punch randomly deals either a percentage of your ' +
			WeaponInterface.strEmoji +
			'STR or ' +
			WeaponInterface.magEmoji +
			'MAG. Punches deals: **?%**, **?%**, **?%**, **?%**, **?%**';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [
			[1, 40],
			[1, 40],
			[1, 40],
			[1, 40],
			[1, 40],
		];
		this.manaRange = [200, 100];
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
		manaLogs.push(`[LRUNE] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		let damageLogs = new Logs();
		let physDamage = 0;
		let magDamage = 0;
		for (let i = 0; i < 5; i++) {
			let damage;
			if (Math.random() < 0.5) {
				/* Calculate damage */
				damage = WeaponInterface.getDamage(me.stats.att, this.stats[i] / 100);
				/* Deal damage */
				damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.PHYSICAL, {
					me,
					allies: team,
					enemies: enemy,
				});
				physDamage += damage.amount;
			} else {
				/* Calculate damage */
				damage = WeaponInterface.getDamage(me.stats.mag, this.stats[i] / 100);
				/* Deal damage */
				damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.MAGICAL, {
					me,
					allies: team,
					enemies: enemy,
				});
				magDamage += damage.amount;
			}
			damageLogs.push(damage.logs);
		}

		logs.push(
			`[LRUNE] ${me.nickname} damaged ${attacking.nickname} for a total of ${physDamage} physical and ${magDamage} magical damage.`,
			damageLogs
		);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
