/*
 * UmU Bot for Discord
 * Copyright (C) 2023 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const PassiveInterface = require('../PassiveInterface.js');

module.exports = class Snail extends PassiveInterface {
	init() {
		this.id = 21;
		this.name = 'Knowledge';
		this.basicDesc = '';
		this.emojis = [
			'<:ckno:1584596650171703449>',
			'<:ukno:1584597085045653555>',
			'<:rkno:1584597010101833799>',
			'<:ekno:1584596726935719946>',
			'<:mkno:1584596940383850667>',
			'<:lkno:1584596871018586142>',
			'<:fkno:1584596800013078761>',
		];
		this.statDesc =
			'This passive does not do anything in battle. However, it will give this animal **?%** extra xp after each battle.';
		this.qualityList = [[5, 15]];
	}
};
