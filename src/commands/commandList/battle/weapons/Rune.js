/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class Rune extends WeaponInterface {
	init() {
		this.id = 4;
		this.disabled = true;
		this.name = 'Rune of the Forgotten';
		this.basicDesc =
			'This item is rewarded to those who played umu bot before the new battle update!\nThis item will increase all stats.';
		this.emojis = [
			'<:crune_4363:1584600365662474300>',
			'<:urune:1584601630278553732>',
			'<:rrune:1584601519997591632>',
			'<:erune:1584600453717696653>',
			'<:mrune:1584600737013436506>',
			'<:lrune_4928:1584600651973918820>',
			'<:frune:1584600546499629116>',
		];
		this.pristineEmojis = [
			'<:pcrune:1584600826515820675>',
			'<:purune:1584601423180595244>',
			'<:prrune:1584601308416057416>',
			'<:perune:1584600921634119832>',
			'<:pmrune:1584601194163208272>',
			'<:plrune:1584601092883353641>',
			'<:pfrune:1584601005931110464>',
		];
		this.defaultEmoji = '<:rune:1584601539639640134>';
		this.statDesc =
			'Increase ALL stats by ?%, and changes your physical attacks to do 65% STR and 65% MAG as TRUE damage. This weapon does not have an active ability.';
		this.availablePassives = [];
		this.passiveCount = 0;
		this.qualityList = [[5, 15]];
		this.unsellable = true;
		this.disableRR = true;
	}

	alterStats(stats) {
		super.alterStats(stats);
		let bonus = stats.hp[1] * (this.stats[0] / 100);
		stats.hp[3] += bonus;
		bonus = stats.att[0] * (this.stats[0] / 100);
		stats.att[1] += bonus;
		bonus = stats.pr[0] * (this.stats[0] / 100);
		stats.pr[1] += bonus;
		bonus = stats.wp[1] * (this.stats[0] / 100);
		stats.wp[3] += bonus;
		bonus = stats.mag[0] * (this.stats[0] / 100);
		stats.mag[1] += bonus;
		bonus = stats.mr[0] * (this.stats[0] / 100);
		stats.mr[1] += bonus;
	}

	attackPhysical(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* Grab an enemy that I'm attacking */
		let attacking = WeaponInterface.getAttacking(me, team, enemy);
		if (!attacking) return;

		let logs = new Logs();

		/* Calculate damage */
		let damage = WeaponInterface.getMixedDamage(me.stats.att, 0.65, me.stats.mag, 0.65);

		/* Deal damage */
		damage = WeaponInterface.inflictDamage(me, attacking, damage, WeaponInterface.TRUE, {
			me,
			allies: team,
			enemies: enemy,
		});

		logs.push(
			`[RUNE] ${me.nickname} damaged ${attacking.nickname} for ${damage.amount} HP`,
			damage.logs
		);
		return logs;
	}
};
