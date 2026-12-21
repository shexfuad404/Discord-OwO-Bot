/*
 * UmU Bot for Discord
 * Copyright (C) 2022 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

exports.alter = function (p, text, opt) {
	switch (p.msg.author.id) {
		case '459469724091154433':
			return quincey(text, opt);
		default:
			return text;
	}
};

function quincey(text, opt) {
	if (opt.type === 'ring') {
		let embed = {};
		switch (opt.ring.id) {
			case 1:
				embed.description =
					'<a:acring:1584597224040566866>Quincey bought a <:Cring_2106:1584597475493281936> **Common Ring** <a:acring:1584597224040566866>';
				embed.color = 13391445;
				break;
			case 2:
				embed.description =
					'<a:aucring:1584597267338367128>Quincey bought an <:Ucring:1584599006254989322> **Unommon Ring** <a:aucring:1584597267338367128>';
				embed.color = 3978440;
				break;
			case 3:
				embed.description =
					'<a:arring:1584597254700802201>Quincey bought a <:Rring_2698:1584598720299667506> **Rare Ring** <a:arring:1584597254700802201>';
				embed.color = 16107621;
				break;
			case 4:
				embed.description =
					'<a:aering:1584597228369223741>Quincey bought an <:Ering_0736:1584597629898068020> **Epic Ring** <a:aering:1584597228369223741>';
				embed.color = 4611818;
				break;
			case 5:
				embed.description =
					'<a:amring:1584597238892601396>Quincey bought a <:Mring_9980:1584598118412980244> **Mythic Ring** <a:amring:1584597238892601396>';
				embed.color = 10445814;
				break;
			case 6:
				embed.description =
					'<a:alring:1584597234920726548>Quincey bought a <a:lring:1584600248381087837> **Legendary Ring** <a:lring:876877927826997259>';
				embed.color = 16577355;
				break;
			case 7:
				embed.description =
					'<a:afring:1584597231611154483>Quincey bought a <a:fring:1584600245453463765> **Fabled Ring** <a:fring:876877836798009384>';
				embed.color = 10280698;
				break;
			default:
				return text;
		}
		return { embed };
	}
	return text;
}
