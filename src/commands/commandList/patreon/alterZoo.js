/*
 * UmU Bot for Discord
 * Copyright (C) 2022 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */
const alterUtils = require('../../../utils/alterUtils.js');

const ranks = {
	c: '<:common:1584595786535280701>',
	u: '<:uncommon:1584595951287537813>',
	r: '<:rare:1584595948636606648>',
	e: '<:epic:1584595798610415747>',
	m: '<:mythic:1584595816897585162>',
	p: '<:patreon:1584596435280863323>',
	cp: '<a:cpatreon:1584597472217538680>',
	l: '<a:legendary:1584595808022560849>',
	g: '<a:gem:1584597860127613040>',
	f: '<a:fabled:1584595802523701299>',
	s: '<:special:1584598849513717932>',
	h: '<a:hidden:1584597930369880144>',
	b: '<a:botrank:1584597348745613436>',
};

exports.alter = async function (p, id, text, info) {
	const result = await checkDb(p, info);
	if (result) return result;
	if (info.paged) return text;
	switch (id) {
		case '250383887312748545':
			return elsa(text);
		case '192692796841263104':
			return dalu(text);
		case '176046069954641921':
			return crown(text);
		case '658299153042112512':
			return heysay(text);
		case '575555630312456193':
			return xmelanie(text);
		case '343094664414363658':
			return tiggy(text);
		case '714215538821431398':
			return ivy(text);
		case '427296171883626496':
			return lIlIIIll(text, info);
		case '460987842961866762':
			return estee(text, info);
		default:
			return text;
	}
};

async function checkDb(p, info) {
	const type = info.paged ? 'paged' : 'message';
	const counts = info.animalCount || {};
	const replacers = {
		username: p.getName(info.user),
		discriminator: info.user.discriminator,
		blank: p.config.emoji.blank,
		currentPage: info.currentPage,
		maxPages: info.maxPages,
		animals: info.animals,
		zooPoints: info.zooPoints,
		countText: info.countText,
		hiddenCount: counts.hidden || 0,
		fabledCount: counts.fabled || 0,
		cpatreonCount: counts.cpatreon || 0,
		distortedCount: counts.distorted || 0,
		botCount: counts.bot || 0,
		gemCount: counts.gem || 0,
		legendaryCount: counts.legendary || 0,
		patreonCount: counts.patreon || 0,
		mythicalCount: counts.mythical || 0,
		specialCount: counts.special || 0,
		epicCount: counts.epic || 0,
		rareCount: counts.rare || 0,
		uncommonCount: counts.uncommon || 0,
		commonCount: counts.common || 0,
	};

	const extraReplacers = {};
	Object.values(p.animalUtil.getRanks() || {}).forEach((rank) => {
		extraReplacers[rank.id] = rank.emoji;
	});

	return alterUtils.getAlterCommand('zoo', info.user, type, replacers, null, null, {
		extraReplacers,
	});
}

function replaceRanks(text, newRanks) {
	for (let rank in newRanks) {
		text = text.replace(ranks[rank], newRanks[rank]);
	}
	return text;
}

//
function elsa(text) {
	let newRanks = {
		c: '<:lilotitlecommon:1584598027728068709>',
		u: '<:mutitleuncommon:1584598125379584073>',
		r: '<:bravetitlerare:1584597352147321034>',
		e: '<:disneytitleepic:1584597534695886848>',
		m: '<:muppetstitlemythic:1584598122003177554>',
		p: '<:treasureplanettitlepat:1584598982192267357>',
		cp: '<:pixarcpat:1584598625269448714>',
		l: '<:lionkingtitlelegendary:1584598031305678969>',
		g: '<:pandfroggem:1584598576535703683>',
		f: '<:frozentitlefabled:1584597824614568118>',
		s: '<:atlantistitlespecial:1584597261340381246>',
		h: '<:hocuspocustitlehidden:1584597937466376324>',
	};
	text = replaceRanks(text, newRanks)
		.replace('Zoo Points', '<:frozentitlefabled:1584597824614568118>ilm Collection Points')
		.split('\n');
	text[0] =
		"<:elsasnowflake1:1584597593521000533><:elsasnowflake2:1584597604468007165> <:frozenN:1584597820873248838>**erdy**<:frozenE:1584597817555558563>**lsa's zoo!** <:elsasnowflake2:1584597604468007165><:elsasnowflake1:1584597593521000533>";

	return text.join('\n');
}

function dalu(text) {
	text = text.replace('Zoo Points', 'Fox Friends').split('\n');
	text[0] = "**Dalu's Kitsune Home**";
	text.pop();
	return text.join('\n');
}

function crown(text) {
	let newRanks = {
		c: '<a:c1:1584597399026802708> <a:c2:1584597402831298630>',
		u: '<a:u1:1584598999200043180> <a:u2:1584599002614337537>',
		r: '<:r1:1584598652461252712> <a:r2:1584598656601030707>',
		e: '<a:e1:1584597574755680388> <a:e2:1584597578819833907>',
		m: '<a:m1:1584598075698323536> <a:m2:1584598079791824936>',
		p: '<a:p1:1584598564800303158> <a:p2:1584598569791520900>',
		cp: '<a:cp1:1584597465091412082> <a:cp2:1584597469172465766>',
		l: '<a:l1:1584598012481503424> <a:l2:1584598017183453206>',
		g: '<a:g1:1584597842129977424> <a:g2:1584597848916230206>',
		f: '<a:f1:1584597657798836347> <a:f2:1584597661682499605>',
		s: '<:blank:1584595081044689029> <a:s1:1584598746660868136>',
		h: '<a:h1:1584597885062742239> <a:h2:1584597889349451916>',
	};
	text = replaceRanks(text, newRanks).split('\n');
	text[0] =
		"<a:peek1:1584598588611363008> <a:peek2:1584598595296952442> <a:peek3:1584598601177505954> <a:crown_7056:1584597482208501772> <:c:663634207175868425> <:r:663634208731824138> <:o:663634208400474113> <:w:663634208530366464> <:n_:1584598129276362842> <a:crown_7056:1584597482208501772> 's zoo! <a:peek4:1584598605245841478> <a:peek2:1584598595296952442> <a:peek1:1584598588611363008>";

	return text.join('\n');
}

function heysay(text) {
	let newRanks = {
		c: '<:1:688486319793504293>',
		u: '<:2:688486338152235240>',
		r: '<:3:688486357995094176>',
		e: '<:4:688486373518606346>',
		m: '<:5:688486388743929927>',
		p: '<:6:688486404954783774>',
		cp: '<:7:688486423384293383>',
		l: '<:8:688486438895222820>',
		g: '<:9_:1584597220668477490>',
		f: '<:10:1584597154440290426>',
		s: '<:11:1584597157942526023>',
		h: '<:12:1584597164871393382>',
	};
	text = replaceRanks(text, newRanks).split('\n');

	text[0] =
		'<:KyoTohru:1584597980080640101>𝔾𝕣𝕒𝕔𝕖’𝕤 𝔽𝕣𝕦𝕚𝕥𝕤 𝔹𝕒𝕤𝕜𝕖𝕥<:KyoTohruFlipped:1584597983461245021>';

	return text.join('\n');
}

function xmelanie(text) {
	let newRanks = {
		c: '<a:xmelanie_c:1584599048466464839>',
		u: '<a:xmelanie_u:1584599085611221163>',
		r: '<a:xmelanie_r:1584599074068504646>',
		e: '<a:xmelanie_e:1584599051947606137>',
		m: '<a:xmelanie_m:1584599066107711559>',
		cp: '<a:xmelanie_p:1584599069555298314>',
		p: '<a:xmelanie_p:1584599069555298314>',
		l: '<a:xmelanie_l:1584599062676770856>',
		g: '<a:xmelanie_g:1584599059224600696>',
		f: '<a:xmelanie_f:1584599055324020858>',
		s: '<a:xmelanie_s:1584599077482537064>',
		b: '<a:xmelanie_b:1584599044557246634>',
	};
	text = replaceRanks(text, newRanks).split('\n');
	text[0] =
		'<:mickey:1584598086699847742><a:stitch_4060:1584598902672330863><a:olaf:1584598546798215278>**Mels Animal Kingdom**<a:dory:1584597541322887339><a:baby_yoda:1584597281972289710><a:castle:1584597406358573056>';
	return text.join('\n');
}

function tiggy(text) {
	let newRanks = {
		c: '<a:C:747731098917929031>',
		u: '<a:U:747731099165130812>',
		r: '<a:R:747731098880049204>',
		e: '<a:E:747731098645299212>',
		m: '<a:M:747732700173041694>',
		cp: '<a:P:747731099039301652>',
		p: '<:TigsSpecialP:1584598951401754755>',
		l: '<a:L:747732700127035453>',
		g: '<a:G:747728798430003230>',
		f: '<a:F:747731099039301702>',
		s: '<a:S:747728798488723516>',
		h: '<a:H:747731098871660607>',
		b: '<a:B__3064:1584597273952788551>',
	};
	text = replaceRanks(text, newRanks).split('\n');
	text[0] =
		'<:tigbush:1584598942480605316> <:TigTree:1584598954996408452> <:tigflowerbush:1584598945831850006> <a:T:747728798367219773><a:I:747728798463688814><a:G:747728798430003230><a:G:747728798430003230><a:Y:747728798233002021><a:Apostrophy:1584597244395520070><a:S:747728798488723516>  <a:Z:747728798295785565><a:O:747728798241521716><a:O_:747728798241521716> <:tigflowerbush:1584598945831850006> <:TigTree:1584598954996408452> <:tigbush:1584598942480605316>';

	return text.join('\n');
}

function ivy(text) {
	let newRanks = {
		c: '<a:arrow:1584597258152976396><a:flower1_7248:1584597719991980155>',
		u: '<a:arrow:1584597258152976396><a:butterfly1:1584597371377942689>',
		r: '<a:arrow:1584597258152976396><a:flower2_6851:1584597726757126246>',
		e: '<a:arrow:1584597258152976396><a:butterfly2:1584597374918074378>',
		m: '<a:arrow:1584597258152976396><a:flower3:1584597729613709427>',
		p: '<a:arrow:1584597258152976396><a:butterfly3:1584597378340622386>',
		cp: '<a:arrow:1584597258152976396><a:flower4:1584597734957260900>',
		l: '<a:arrow:1584597258152976396><a:butterfly4:1584597382425747486>',
		g: '<a:arrow:1584597258152976396><a:flower5:1584597739373731840>',
		f: '<a:arrow:1584597258152976396><a:butterfly5:1584597385869398139>',
		s: '<a:arrow:1584597258152976396><a:flower6:1584597743735799840>',
		h: '<a:arrow:1584597258152976396><a:butterfly1:1584597371377942689>',
		b: '<a:arrow:1584597258152976396><a:flower1_7248:1584597719991980155>',
	};

	text = replaceRanks(text, newRanks).split('\n');
	text[0] =
		'<a:butterfly1:1584597371377942689> <a:heart1:1584597919124951170> <a:wingleft:1584599035296092261> <:_i:1584597137277059112> <:_v:1584597140460671015> <:_y:1584597144109715556> <a:wingright:1584599039796584549> <a:heart1:1584597919124951170> <a:butterfly1:1584597371377942689>';

	return text.join('\n');
}

function lIlIIIll(text, opt) {
	let newRanks = {
		c: '<:death_3914:1584597521014202450>',
		u: '<:death_3914:1584597521014202450>',
		r: '<:death_3914:1584597521014202450>',
		e: '<:death_3914:1584597521014202450>',
		m: '<:death_3914:1584597521014202450>',
		p: '<:death_3914:1584597521014202450>',
		cp: '<:death_3914:1584597521014202450>',
		l: '<:death_3914:1584597521014202450>',
		g: '<:death_3914:1584597521014202450>',
		f: '<:death_3914:1584597521014202450>',
		s: '<:death_3914:1584597521014202450>',
		h: '<:death_3914:1584597521014202450>',
		b: '<:death_3914:1584597521014202450>',
	};

	text = replaceRanks(text, newRanks).split('\n');
	text[0] = `-漫~'¨¯¨'·舞~ ${opt.user.username} ~舞'¨¯¨'·~漫-`;

	return text.join('\n');
}

function estee(text, _opt) {
	let newRanks = {
		c: '<a:c_:1584597393847095548>',
		u: '<a:u_:1584598995240755351>',
		r: '<a:r_:1584598646123663583>',
		e: '<a:e_:1584597571073220708>',
		m: '<a:m_:1584598066886082653>',
		p: '<a:p_:1584598561151127665>',
		cp: '<a:p_:1584598561151127665>',
		l: '<a:l_:1584597991304601680>',
		g: '<a:g_:1584597838338199562>',
		f: '<a:f_:1584597653784633497>',
		s: '<a:s_:1584598742730809484>',
		h: '<a:h_:1584597881711632444>',
		b: '<a:b__8521:1584597270589083842>',
	};

	text = replaceRanks(text, newRanks).split('\n');
	text[0] = "꧁༺ 𝓔𝓼𝓽𝓮𝓮'𝓼 𝓒𝓮𝓶𝓮𝓽𝓮𝓻𝔂 ༻꧂";

	return text.join('\n');
}
