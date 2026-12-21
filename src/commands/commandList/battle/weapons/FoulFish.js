/*
 * UmU Bot for Discord
 * Copyright (C) 2023 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class FoulFish extends WeaponInterface {
	init() {
		this.id = 21;
		this.name = 'Foul Fish';
		this.basicDesc = '';
		this.emojis = [
			'<:cffish:1584600318833066125>',
			'<:uffish:1584601585978310849>',
			'<:rffish:1584601472979443804>',
			'<:effish:1584600408934981834>',
			'<:mffish:1584600696395927766>',
			'<:lffish:1584600607233409156>',
			'<:fffish:1584600497061499020>',
		];
		this.pristineEmojis = [
			'<:pcffish:1584600785109655613>',
			'<:puffish:1584601374455500973>',
			'<:prffish:1584601251243626628>',
			'<:peffish:1584600875442249738>',
			'<:pmffish:1584601155009253477>',
			'<:plffish:1584601054018932916>',
			'<:pfffish:1584600966974541865>',
		];
		this.defaultEmoji = '<:ffish:1584600500161216724>';
		this.statDesc = `Deal **?%** of your ${WeaponInterface.strEmoji}STR to a random enemy and apply **Stinky** for 2 turns.`;
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [[50, 80]];
		this.manaRange = [280, 180];
		this.buffList = [12];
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
		manaLogs.push(`[FFISH] ${me.nickname} used ${mana.amount} WP`, mana.logs);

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
			`[FFISH] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP and applied Stinky`,
			damage.logs
		);
		logs.addSubLogs(buffLogs);

		logs.addSubLogs(manaLogs);

		return logs;
	}
};
