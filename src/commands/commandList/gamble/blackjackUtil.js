/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const cards = [
	'<:cardback:1584596286655569986>',
	'<:as:1584596279449882764>',
	'<:2s:1584596028911521792>',
	'<:3s:1584596070087004361>',
	'<:4s:1584596101707866162>',
	'<:5s:1584596131663450112>',
	'<:6s:1584596165348040786>',
	'<:7s:1584596192401301587>',
	'<:8s:1584596223204008006>',
	'<:9s:1584596253260382311>',
	'<:10s:1584595984523067463>',
	'<:js:1584596310772682752>',
	'<:qs:1584596374891139304>',
	'<:ks:1584596342590808196>',
	'<:ac:1584596259547914311>',
	'<:2c:1584595991107997859>',
	'<:3c:1584596043637727492>',
	'<:4c:1584596077443678299>',
	'<:5c:1584596108091330690>',
	'<:6c:1584596138537914400>',
	'<:7c:1584596171748548811>',
	'<:8c:1584596201603596428>',
	'<:9c:1584596231114592508>',
	'<:10c:1584595957759221790>',
	'<:jc:1584596290443157634>',
	'<:qc:1584596352099164311>',
	'<:kc:1584596317836017684>',
	'<:ah:1584596272835465308>',
	'<:2h:1584596021714100285>',
	'<:3h:1584596058942476398>',
	'<:4h:1584596094925410537>',
	'<:5h:1584596124361039985>',
	'<:6h:1584596153981468772>',
	'<:7h:1584596185501532231>',
	'<:8h:1584596216438587493>',
	'<:9h:1584596244586565644>',
	'<:10h:1584595977694609509>',
	'<:jh:1584596303134859476>',
	'<:qh:1584596367932924045>',
	'<:kh:1584596335829713027>',
	'<:ad:1584596266338492466>',
	'<:2d:1584596010724753468>',
	'<:3d:1584596051720019981>',
	'<:4d:1584596087719723039>',
	'<:5d:1584596116668813533>',
	'<:6d:1584596146372739152>',
	'<:7d:1584596178614616288>',
	'<:8d:1584596209660854353>',
	'<:9d:1584596237657706589>',
	'<:10d:1584595970849771611>',
	'<:jd:1584596296495530128>',
	'<:qd:1584596360630501376>',
	'<:kd:1584596324794372127>',
];
const cardsf = [
	'<:cardback:1584596286655569986>',
	'<a:asf:1584596283358847006>',
	'<a:2sf:1584596036213674024>',
	'<a:3sf:1584596074109079654>',
	'<a:4sf:1584596105008652298>',
	'<a:5sf:1584596134960300123>',
	'<a:6sf:1584596168074203147>',
	'<a:7sf:1584596198415925300>',
	'<a:8sf:1584596227234996277>',
	'<a:9sf:1584596256263643176>',
	'<a:10sf:1584595987886776492>',
	'<a:jsf:1584596314090504398>',
	'<a:qsf:1584596378355503145>',
	'<a:ksf:1584596346332127262>',
	'<a:acf:1584596262907416606>',
	'<a:2cf:1584596005867880560>',
	'<a:3cf:1584596048331153599>',
	'<a:4cf:1584596083563040880>',
	'<a:5cf:1584596113116233791>',
	'<a:6cf:1584596141763330159>',
	'<a:7cf:1584596175586066572>',
	'<a:8cf:1584596206279983288>',
	'<a:9cf:1584596234255990815>',
	'<a:10cf:1584595965321551926>',
	'<a:jcf:1584596293303668817>',
	'<a:qcf:1584596356155310151>',
	'<a:kcf:1584596320809779202>',
	'<a:ahf:1584596276111216721>',
	'<a:2hf:1584596025484517386>',
	'<a:3hf:1584596065389387857>',
	'<a:4hf:1584596098310348812>',
	'<a:5hf:1584596127947170033>',
	'<a:6hf:1584596161636073524>',
	'<a:7hf:1584596189486125257>',
	'<a:8hf:1584596219785642164>',
	'<a:9hf:1584596250551124070>',
	'<a:10hf:1584595981159108830>',
	'<a:jhf:1584596306561597491>',
	'<a:qhf:1584596371493756958>',
	'<a:khf:1584596339000352812>',
	'<a:adf:1584596269689479228>',
	'<a:2df:1584596014172479488>',
	'<a:3df:1584596055356342400>',
	'<a:4df:1584596091654111373>',
	'<a:5df:1584596119952826605>',
	'<a:6df:1584596150676103258>',
	'<a:7df:1584596182221590629>',
	'<a:8df:1584596213007777874>',
	'<a:9df:1584596241419870249>',
	'<a:10df:1584595974503006228>',
	'<a:jdf:1584596299842584626>',
	'<a:qdf:1584596364094865408>',
	'<a:kdf:1584596331408920607>',
];
const global = require('../../../utils/global.js');
const config = require('../../../data/config.json');
const random = require('random-number-csprng');
//back = b, flip = f, card = c

exports.randCard = randCard;
async function randCard(deck, type) {
	let card = deck.splice(await random(0, deck.length - 1), 1)[0];
	return { card: card, type: type };
}

exports.generateSQL = generateSQL;
function generateSQL(hand, dealer, id) {
	id = '(SELECT bjid FROM blackjack WHERE id = ' + id + ')';
	let sql = '';
	for (let i = 0; i < hand.length; i++)
		sql +=
			'INSERT INTO blackjack_card (bjid,card,dealer,sort) VALUES (' +
			id +
			',' +
			hand[i].card +
			',0,' +
			(i + 1) +
			') ON DUPLICATE KEY UPDATE dealer = 0,sort= ' +
			(i + 1) +
			';';
	for (let i = 0; i < dealer.length; i++)
		sql +=
			'INSERT INTO blackjack_card (bjid,card,dealer) VALUES (' +
			id +
			',' +
			dealer[i].card +
			',' +
			(dealer.length - i) +
			') ON DUPLICATE KEY UPDATE dealer = 2,sort=0;';
	return sql;
}

exports.initDeck = initDeck;
function initDeck(deck, player, dealer) {
	for (let i = 0; i < player.length; i++) deck.splice(deck.indexOf(player[i].card), 1);
	for (let i = 0; i < dealer.length; i++) deck.splice(deck.indexOf(dealer[i].card), 1);
	return deck;
}

exports.generateEmbed = generateEmbed;
function generateEmbed(author, dealer, player, bet, end, winnings) {
	let color = config.embed_color;
	let footer = '🎲 ~ game in progress';
	let dealerValue = cardValue(dealer);
	let playerValue = cardValue(player);
	if (end == 'w') {
		color = 65280;
		footer = '🎲 ~ You won ' + global.toFancyNum(winnings) + ' cowoncy!';
	} else if (end == 'l') {
		color = 16711680;
		footer = '🎲 ~ You lost ' + global.toFancyNum(bet) + ' cowoncy!';
	} else if (end == 'tb') {
		color = 6381923;
		footer = '🎲 ~ You both bust!';
	} else if (end == 't') {
		color = 6381923;
		footer = '🎲 ~ You tied!';
	} else dealerValue.points = dealerValue.shownPoints + '+?';

	let embed = {
		color: color,
		footer: {
			text: footer,
		},
		author: {
			name: author.username + ', you bet ' + global.toFancyNum(bet) + ' to play blackjack',
			icon_url: author.avatarURL,
		},
		fields: [
			{
				name: 'Dealer `[' + dealerValue.points + ']`',
				value: dealerValue.display,
				inline: true,
			},
			{
				name:
					author.username + ' `[' + playerValue.points + ']' + (playerValue.ace ? '*' : '') + '`',
				value: playerValue.display,
				inline: true,
			},
		],
	};

	return embed;
}

exports.cardValue = cardValue;
function cardValue(deck) {
	let text = '';
	let points = 0;
	let unhiddenPoints = 0;
	let aces = 0;
	for (let i = 0; i < deck.length; i++) {
		let value = deck[i].card % 13;

		if (deck[i].type == 'f') text += cardsf[deck[i].card] + ' ';
		else if (deck[i].type == 'c') text += cards[deck[i].card] + ' ';
		else text += cards[0] + ' ';

		if (value >= 10 || value == 0) {
			points += 10;
			if (deck[i].type == 'f' || deck[i].type == 'c') unhiddenPoints += 10;
		} else if (value > 1) {
			points += value;
			if (deck[i].type == 'f' || deck[i].type == 'c') unhiddenPoints += value;
		} else {
			if (deck[i].type == 'f' || deck[i].type == 'c') unhiddenPoints++;
			points++;
			aces++;
		}
	}

	let usedAces = 0;
	for (let i = 0; i < aces; i++) {
		points += 10;
		if (points > 21) {
			usedAces++;
			points -= 10;
		}
	}

	let ace = false;
	if (aces > 0 && usedAces < aces) ace = true;

	return {
		display: text,
		points: points,
		shownPoints: unhiddenPoints,
		ace: ace,
	};
}
