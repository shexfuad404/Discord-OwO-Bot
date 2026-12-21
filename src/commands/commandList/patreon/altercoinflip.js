/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

exports.alter = function (id, text) {
	if (id == '220934553861226498') return geist(text);
	else return text;
};

function geist(text) {
	text = text.replace('<:tail:1584596472303718401>', '<a:dtail:1584597556640616580>');
	text = text.replace('<:head:1584596457078390900>', '<a:dhead:1584597527364108339>');
	text = text.replace('<a:coinflip:1584596441442160721>', '<a:dcoin:1584597517251645620>');
	text = text.replace('The coin spins...', 'He flips the fabled coin...');
	text = text.replace('you', 'he');
	var embed = {
		description: text,
		color: 6315775,
	};
	if (text.includes(' won ')) {
		embed.thumbnail = {
			url: 'https://cdn.discordapp.com/attachments/476656258527526922/522495882281877505/giphy_2.gif',
		};
	} else if (text.includes('lost it')) {
		embed.thumbnail = {
			url: 'https://cdn.discordapp.com/attachments/476656258527526922/521256113845567498/tenor_3.gif',
		};
	}
	return { embed };
}
