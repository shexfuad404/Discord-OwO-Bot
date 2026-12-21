/*
 * UmU Bot for Discord
 * Copyright (C) 2021 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */
const alterUtils = require('../../../utils/alterUtils.js');

exports.alter = async function (p, id, text, info) {
	const result = await checkDb(p, info);
	if (result) return result;
	switch (id) {
		case '605994815317999635':
			return rhine(p, info);
		case '460987842961866762':
			return estee(p, info);
		case '692146302284202134':
			return leila(p, info);
		default:
			return text;
	}
};

async function checkDb(p, info) {
	const type = 'display';
	const replacers = {
		username: p.getName(info.user),
		discriminator: info.user.discriminator,
		blank: p.config.emoji.blank,
		amount: info.money,
	};

	return alterUtils.getAlterCommand('cowoncy', info.user, type, replacers);
}

function rhine(p, info) {
	const cashEmoji = '<a:blossom:1584597331959881809>';
	const embed = {
		color: 16762075,
		image: {
			url: 'https://media.discordapp.net/attachments/886547029478768640/969854561760206848/ezgif-3-7bbcfd4a0b.gif',
		},
		description: `${cashEmoji} **${info.user.username}** has 88 cherry blossoms trees with **${info.money} blossoms** in total!`,
	};
	return { embed };
}

function estee(p, info) {
	const pearl = '<:pearl_1876:1584598583905226793>';
	const dot = '<a:dot:1584597544724332544>';
	const sparkle = '<a:sparkle_0336:1584598813484777472>';
	return `${pearl} **|** 𝚢𝚘𝚞𝚛 𝚘𝚌𝚎𝚊𝚗 𝚒𝚜 𝚏𝚒𝚕𝚕𝚎𝚍 𝚠𝚒𝚝𝚑 **${info.money}** 𝚙𝚎𝚊𝚛𝚕𝚜 ${dot} ${sparkle}`;
}

function leila(p, info) {
	const star = '<:star_6551:1584598869378080965>';
	const moon = '<:moon_1176:1584598097898635395>';
	return (
		`${star} **| ${info.user.username}**, your galaxy has **__${info.money}__** **stars!**` +
		`\n${p.config.emoji.blank} **|** You're the star in my galaxy ${moon}`
	);
}
