/*
 * UmU Bot for Discord
 * Copyright (C) 2023 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const Logs = require('../util/logUtil.js');

module.exports = class CRune extends WeaponInterface {
	init() {
		this.id = 18;
		this.disabled = true;
		this.name = 'Rune of Celebration';
		this.basicDesc =
			"This item was available to find on UmU Bot's 3 million server event.\nThis item will restore teammate's health and mana over time.";
		this.emojis = [
			'<:ccrune:1584600311689908385>',
			'<:ucrune:1584601574708215968>',
			'<:rcrune:1584601463739650058>',
			'<:ecrune:1584600402572345434>',
			'<:mcrune:1584600689768800327>',
			'<:lcrune:1584600599134085234>',
			'<:fcrune:1584600489171886133>',
		];
		this.pristineEmojis = [
			'<:pccrune:1584600777865953280>',
			'<:pucrune:1584601365672628244>',
			'<:prcrune:1584601243962310810>',
			'<:pecrune:1584600868609859735>',
			'<:pmcrune:1584601138752262275>',
			'<:plcrune:1584601046376906823>',
			'<:pfcrune:1584600959294902382>',
		];
		this.defaultEmoji = '<:crune_4142:1584600362722132062>';
		this.statDesc = 'Apply **Celebration** to an ally with the lowest health for 3 turns.';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [];
		this.manaRange = [200, 100];
		this.buffList = [10];
	}

	attackWeapon(me, team, enemy) {
		if (me.stats.hp[0] <= 0) return;

		/* No mana */
		if (me.stats.wp[0] < this.manaCost) return this.attackPhysical(me, team, enemy);

		let logs = new Logs();

		/* Grab lowest hp without buff*/
		let lowest = WeaponInterface.getLowestHp(team, { noBuff: this.buffList[0] });
		if (!lowest || WeaponInterface.isMaxHp(lowest)) return this.attackPhysical(me, team, enemy);

		/* Grab buff and bind it to our animal */
		let buff = this.getBuffs(me)[0];
		let buffLogs = buff.attemptBind(lowest, 3, {
			me: me,
			allies: team,
			enemies: enemy,
		});
		logs.push(`[CRUNE] ${me.nickname} applied Celebration to ${lowest.nickname}`);

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(me, this.manaCost, me, {
			me,
			allies: team,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[CRUNE] ${me.nickname} used ${mana.amount} WP`, mana.logs);

		logs.addSubLogs(buffLogs);
		logs.addSubLogs(manaLogs);
		return logs;
	}
};
