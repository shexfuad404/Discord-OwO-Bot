/*
 * UmU Bot for Discord
 * Copyright (C) 2023 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class LeechingScythe extends WeaponInterface {
	init() {
		this.id = 20;
		this.name = 'Leeching Scythe';
		this.basicDesc = '';
		this.emojis = [
			'<:clsyth:1584600344380440626>',
			'<:ulsyth:1584601611328557056>',
			'<:rlsyth:1584601501484064881>',
			'<:elsyth:1584600436491559083>',
			'<:mlsyth:1584600719401689242>',
			'<:llsyth:1584600631296000000>',
			'<:flsyth:1584600525498884287>',
		];
		this.pristineEmojis = [
			'<:pclsyth:1584600806102012127>',
			'<:pulsyth:1584601401282134179>',
			'<:prlsyth:1584601277441118308>',
			'<:pelsyth:1584600897554612404>',
			'<:pmlsyth:1584601173103480872>',
			'<:pllsyth:1584601073392558150>',
			'<:pflsyth:1584600985505103872>',
		];
		this.defaultEmoji = '<:lsyth:1584600662778314813>';
		this.statDesc = `Deal **?%** of your ${WeaponInterface.strEmoji}STR to a random enemy and apply **Leech** for 3 turns. If the **Leech** debuff is already on the target, deal **+?%** more damage.`;
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [
			[50, 80],
			[40, 60],
		];
		this.manaRange = [230, 130];
		this.buffList = [11];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;
		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* Grab an enemy that I'm attacking */
		let attacking = WeaponInterface.getAttacking(me, team, enemy);
		if (!attacking) return;

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[LSYTH] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		let damagePercent = this.stats[0];
		let appliedLeech = false;
		let buffLogs;
		if (attacking.buffs.findIndex((buff) => buff.id === this.buffList[0]) < 0) {
			appliedLeech = true;
			let buff = this.getBuffs(me)[0];
			buffLogs = buff.attemptBind(attacking, 3, {
				me,
				allies: team,
				enemies: enemy,
			});
		} else {
			damagePercent += this.stats[1];
		}

		/* Calculate damage */
		let damage = WeaponInterface.getDamage(me.stats.att, damagePercent / 100);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.PHYSICAL, {
			me,
			allies: team,
			enemies: enemy,
		});

		logs.push(
			`[LSYTH] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP${
				appliedLeech ? ' and applied Leech' : ''
			}`,
			damage.logs
		);
		logs.addSubLogs(buffLogs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
