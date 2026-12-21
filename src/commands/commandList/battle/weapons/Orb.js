/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const WeaponInterface = require('../WeaponInterface.js');

module.exports = class Orb extends WeaponInterface {
	init() {
		this.id = 6;
		this.name = 'Orb of Potency';
		this.basicDesc = '';
		this.emojis = [
			'<:corb:1584600347396018332>',
			'<:uorb:1584601615065809047>',
			'<:rorb:1584601505346879659>',
			'<:eorb:1584600440610496542>',
			'<:morb:1584600723742662686>',
			'<:lorb:1584600634924073051>',
			'<:forb:1584600529235873945>',
		];
		this.pristineEmojis = [
			'<:pcorb:1584600810698973374>',
			'<:puorb:1584601405098954945>',
			'<:prorb:1584601282189070546>',
			'<:peorb:1584600905280389302>',
			'<:pmorb:1584601176425500792>',
			'<:plorb:1584601077347778742>',
			'<:pforb:1584600989061742633>',
		];
		this.defaultEmoji = '<:orb:1584600763282493450>';
		this.statDesc = 'This weapon has no active ability, but comes with two passives!';
		this.availablePassives = 'all';
		this.passiveCount = 2;
		this.qualityList = [];
	}
};
