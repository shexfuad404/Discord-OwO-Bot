/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const _blank = '<:blank:1584595081044689029>';
const eggplant = '<:eggplant:1584596454272667839>';
const heart = '<:heart_2522:1584596461709033616>';
const cherry = '<:cherry:1584596438179119225>';
const cowoncy = '<:cowoncy_6496:1584596445544194212>';
const o = '<:o_:1584596466184228935>';
const w = '<:w_:1584596476108087457>';
const moving = '<a:slot_gif:1584596469766164571>';

exports.alter = function (id, text) {
	switch (id) {
		case '220934553861226498':
			return geist(text);
		default:
			return text;
	}
};

function geist(text) {
	let fw = '<:fw:1584597828217348197>';
	let fo = '<:fo:1584597747686973552>';
	let fheart = '<:fheart:1584597679973994526>';
	let feggplant = '<:feggplant:1584597676303974412>';
	let fcowoncy = '<:fcowoncy:1584597672784826408>';
	let fcherry = '<:fcherry:1584597668875866258>';
	let fmoving = '<a:dslot:1584597553025130608>';
	text = text
		.replace(new RegExp(eggplant, 'g'), feggplant)
		.replace(new RegExp(heart, 'g'), fheart)
		.replace(new RegExp(cherry, 'g'), fcherry)
		.replace(new RegExp(cowoncy, 'g'), fcowoncy)
		.replace(new RegExp(o, 'g'), fo)
		.replace(new RegExp(w, 'g'), fw)
		.replace(new RegExp(moving, 'g'), fmoving)
		.replace('**`___SLOTS___  `**', '**`⭐  SLOTS  ⭐`**')
		.replace('`|         |`', '`|           |`')
		.replace('`|         |`', '`|    UmU    |`')
		.replace('\n<', '\n      <');
	let line1 = text.match(/[^>]+bet <:cowoncy_3441:1584596423515709624> [0-9,]+/gi);
	if (line1) {
		text = text.replace(line1[0], '');
		text += '\n' + line1[0].trim();
	}
	let line2 = text.match(/ {2}and won <:cowoncy_3441:1584596423515709624> [0-9,]+/gi);
	if (line2) {
		text = text.replace(line2[0], '');
		text += '\n' + line2[0].trim();
	}
	let line3 = text.match('and won nothing... :c');
	if (line3) {
		text = text.replace(line3[0], '');
		text += '\n' + line3[0].trim();
	}

	return text;
}
