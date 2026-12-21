/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');
const battleUtil = require('../util/battleUtil.js');
const Logs = require('../util/logUtil.js');

module.exports = class Shield extends WeaponInterface {
	init() {
		this.id = 5;
		this.name = "Defender's Aegis";
		this.basicDesc = '';
		this.emojis = [
			'<:cshield:1584600371307741276>',
			'<:ushield:1584601633998905395>',
			'<:rshield:1584601525068759151>',
			'<:eshield:1584600456892522656>',
			'<:mshield:1584600740012228648>',
			'<:lshield:1584600655811706992>',
			'<:fshield:1584600549981163540>',
		];
		this.pristineEmojis = [
			'<:pcshield:1584600830261338214>',
			'<:pushield:1584601427349602486>',
			'<:prshield:1584601311788269708>',
			'<:peshield:1584600924926644294>',
			'<:pmshield:1584601213171671091>',
			'<:plshield:1584601098495459349>',
			'<:pfshield:1584601009374761043>',
		];
		this.defaultEmoji = '<:shield:1584601552985915412>';
		this.statDesc = 'Adds a **taunt** buff to your animal for 2 turns';
		this.availablePassives = 'all';
		this.passiveCount = 1;
		this.qualityList = [];
		this.manaRange = [250, 150];
		this.buffList = [1];
	}

	preTurn(animal, ally, enemy, action) {
		if (action != battleUtil.weapon) return;

		if (animal.disabled && !animal.disabled.canAttack) return;

		/* If dead */
		if (animal.stats.hp[0] <= 0) return;

		/* No mana */
		if (animal.stats.wp[0] < this.manaCost) return;

		/* check if we already have the buff or not */
		for (let i in animal.buffs) if (animal.buffs[i].id == this.buffList[0]) return;

		let logs = new Logs();

		/* Grab buff and bind it to our animal */
		let buff = this.getBuffs(animal)[0];
		let buffLogs = buff.attemptBind(animal, 2, {
			me: animal,
			allies: ally,
			enemies: enemy,
		});
		logs.push(`[AEGIS] ${animal.nickname} used taunt`);

		/* deplete weapon points*/
		let mana = WeaponInterface.useMana(animal, this.manaCost, animal, {
			me: animal,
			allies: ally,
			enemies: enemy,
		});
		let manaLogs = new Logs();
		manaLogs.push(`[AEGIS] ${animal.nickname} used ${mana.amount} WP`, mana.logs);

		logs.addSubLogs(buffLogs);
		logs.addSubLogs(manaLogs);

		return logs;
	}

	attackWeapon(me, team, enemy) {
		/* Don't attack if we used an ability */
		for (let i in me.buffs)
			if (me.buffs[i].id == this.buffList[0] && me.buffs[i].justCreated) return;
		return this.attackPhysical(me, team, enemy);
	}
};
