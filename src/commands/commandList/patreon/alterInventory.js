/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */
const alterUtils = require('../../../utils/alterUtils.js');

const _blank = '<:blank:1584595081044689029>';
const gems = require('../../../data/gems.json').gems;
const emojis = {
	box: '<:box_7425:1584596420521107466>',
	crate: '<:crate:1584595105346752672>',
	wallpaper: '🖼️',
	photo: '🖼',
};
for (let i in gems) {
	emojis[i] = gems[i].emoji;
}

exports.alter = async function (p, text, info) {
	const result = await checkDb(p, info);
	if (result) return result;
	switch (p.msg.author.id) {
		case '658299153042112512':
			return grace(text);
		case '456598711590715403':
			return lexx(p, info);
		case '427296171883626496':
			return lIlIIIll(p, info);
		case '460987842961866762':
			return estee(p, info);
		case '709396638661083146':
			return rosie(p, info);
		case '683742950668501001':
			return dadada(p, info);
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
		inventory: info.inv,
	};

	return alterUtils.getAlterCommand('inventory', info.user, type, replacers);
}

function grace(text) {
	let newEmojis = {
		cgem1: '<:LoveDigivice:1584598045390282903>',
		ugem1: '<:CourageDigivice:1584597461845016616>',
		rgem1: '<:SincerityDigivice:1584598795457527950>',
		egem1: '<:FriendshipDigivice:1584597813248135332>',
		mgem1: '<:KnowledgeDigivice:1584597973000654848>',
		lgem1: '<:HopeDigivice:1584597948107464845>',
		fgem1: '<:LightDigivice:1584598024137744415>',

		cgem3: '<:LoveDigicrest:1584598041938370693>',
		ugem3: '<:CourageDigicrest:1584597458275541174>',
		rgem3: '<:SincerityDigicrest:1584598791787642910>',
		egem3: '<:FriendshipDigicrest:1584597809561206947>',
		mgem3: '<:KnowledgeDigicrest:1584597965685923940>',
		lgem3: '<:HopeDigicrest:1584597944487772220>',
		fgem3: '<:LightDigicrest:1584598020647952384>',

		cgem4: '<:SoraD3:1584598802654830592>',
		ugem4: '<:TaichiD3:1584598920435204197>',
		rgem4: '<:MimiD3:1584598090244165662>',
		egem4: '<:YamatoD3:1584599093286535218>',
		mgem4: '<:IzumiD3:1584597957058236618>',
		lgem4: '<:TakeruD3:1584598923727601755>',
		fgem4: '<:HikariD3:1584597933851148409>',

		box: '<:Lootbox:1584598035394990162>',
		crate: '<:WeaponCrate:1584599024659603476>',
		wallpaper: '<:Background:1584597289547342004>',
		photo: '<:photo:1584598617182834809>',
	};
	for (let i in newEmojis) {
		text = text.replace(emojis[i], newEmojis[i]);
	}
	text = text.split('\n');
	text[0] = "𝔊𝔯𝔞𝔠𝔢'𝔰 𝔇𝔦𝔤𝔦 𝔖𝔲𝔭𝔭𝔩𝔦𝔢𝔰";
	text = text.join('\n');

	return text;
}

function lexx(p, info) {
	const embed = {
		color: p.config.embed_color,
		description: `**${info.user.username}'s inv of Rings, Tickets, Gems & Weapons**\n${info.inv}`,
	};
	return { embed };
}

function lIlIIIll(p, info) {
	const embed = {
		color: 1,
		image: {
			url: 'https://cdn.discordapp.com/attachments/787404412335161354/889274811908513842/output-onlinegiftools_34.gif',
		},
		description: `**====== ${info.user.username}'s Inventory ======**\n${info.inv}`,
	};
	return { embed };
}

function estee(p, info) {
	const embed = {
		color: 8421504,
		author: {
			name: "꧁•⊹٭𝙴𝚜𝚝𝚎𝚎'𝚜 𝚂𝚎𝚌𝚛𝚎𝚝 𝚃𝚛𝚎𝚊𝚜𝚞𝚛𝚎𝚜٭⊹•꧂",
		},
		image: {
			url: 'https://imgur.com/YNXAIZC.gif',
		},
		description: info.inv,
	};
	return { embed };
}

function rosie(p, info) {
	const embed = {
		color: 1,
		author: {
			name: '❀ 𝐑𝐨𝐬𝐢𝐞𝐬 𝐅𝐥𝐨𝐰𝐞𝐫 𝐈𝐧𝐯𝐞𝐧𝐭𝐨𝐫𝐲 ❀',
		},
		image: {
			url: 'https://cdn.discordapp.com/attachments/915122067865751562/976038270255378512/3A85D5FA-B90D-40B5-AB5F-C7EEBCDCB4C1.gif',
		},
		description: info.inv,
	};
	return { embed };
}

function dadada(p, info) {
	const embed = {
		color: 1,
		image: {
			url: 'https://cdn.discordapp.com/attachments/961392039482753064/1004148773582295070/DA43901A-C66C-460A-AC6F-9DF885F253AB.gif',
		},
		description: `**<a:heart_1068:1584597906147643503> 𝔻𝕒𝕕𝕒’𝕤 𝕚𝕟𝕧𝕖𝕟𝕥𝕠𝕣𝕪 <a:heart_1068:1584597906147643503>**\n${info.inv}`,
	};
	return { embed };
}
