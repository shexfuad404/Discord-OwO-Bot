/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const blank = '<:blank:1584595081044689029>';

exports.alter = function (id, text, info) {
	switch (id) {
		case '456598711590715403':
			return lexx(text, info);
	}
	return text;
};

function lexx(text, info) {
	return {
		embed: {
			description:
				`<:owo_8655:1584598554020810772> **| ${info.author.username}** says: "${info.text}"\n` +
				`${blank} **|** The more times I type in the word **UmU**,\n` +
				`${blank} **|** the Faster I will become a Multi-Billionaire.`,
			color: 8240363,
			thumbnail: {
				url: 'https://cdn.discordapp.com/attachments/696878982758531152/827948228099965008/Professor.png',
			},
		},
	};
}
