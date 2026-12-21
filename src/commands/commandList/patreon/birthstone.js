/*
 * UmU Bot for Discord
 * Copyright (C) 2024 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');

const owners = ['184587051943985152', '460987842961866762'];
const desc =
	"The passage of time is explored through the journey of life. A quest to find the precious gemstones that represents one's birth. Months may pass and possibly a life time to complete. Unlock two hidden gemstones, moonstone & sunstone once you have completed the twelve; Garnet, Amethyst, Aquamarine, Diamond, Emerald, Pearl, Ruby, Peridot, Sapphire, Opal, Citrine, Topaz.";

let ownersString = `?${owners[owners.length - 1]}?`;
if (owners.slice(0, -1).length) {
	ownersString = `?${owners.slice(0, -1).join('?, ?')}?, and ${ownersString}`;
}
const data = 'gemstones';

const birthstones = {
	garnet: {
		emoji: '<:garnet:1584599498200449126>',
		name: 'Garnet',
		text: 'You have been given  love, friendship and loyalty.',
	},
	amethyst: {
		emoji: '<:amethyst:1584599149196746943>',
		name: 'Amethyst',
		text: 'You have been given peace, serenity and royalty.',
	},
	aquamarine: {
		emoji: '<:aquamarine:1584599155907764265>',
		name: 'Aquamarine',
		text: 'You have been given youth, honesty and truth.',
	},
	diamond: {
		emoji: '<:diamond:1584599423177068545>',
		name: 'Diamond',
		text: 'You have been given Stone of commitment, endless and promise.',
	},
	emerald: {
		emoji: '<:emerald:1584599468819349614>',
		name: 'Emerald',
		text: 'You have been given Signifies elegance, prosperity and health.',
	},
	pearl: {
		emoji: '<:pearl_7578:1584599799326580987>',
		name: 'Pearl',
		text: 'You have been given Stone of purity, beauty and growth.',
	},
	ruby: {
		emoji: '<:ruby:1584599942343819274>',
		name: 'Ruby',
		text: 'You have been given Stone of harmony, passion and power.',
	},
	peridot: {
		emoji: '<:peridot:1584599808268570856>',
		name: 'Peridot',
		text: 'You have been given Stone of protection, repels nighttime evil spirits.',
	},
	sapphire: {
		emoji: '<:sapphire:1584599970965885099>',
		name: 'Sapphire',
		text: 'You have been given wisdom, nobility and royalty.',
	},
	opal: {
		emoji: '<:opal:1584599779474931722>',
		name: 'Opal',
		text: 'You have been given Stone of healing, energy and hope.',
	},
	citrine: {
		emoji: '<:citrine:1584599311595995238>',
		name: 'Citrine',
		text: 'You have been given Stone of inspiration, strength and success.',
	},
	topaz: {
		emoji: '<:topaz:1584600129166385382>',
		name: 'Topaz',
		text: 'You have been given Stone of clarity, wealth and good fortune.',
	},
	moonstone: {
		emoji: '<:moonstone:1584599745408540792>',
		name: 'Moonstone',
		text: 'You have been given Stone of night, divinity and calmness.',
	},
	sunstone: {
		emoji: '<:sunstone:1584600091786747996>',
		name: 'Sunstone',
		text: 'You have been given Stone of day, blessing and brightness.',
	},
};
for (let key in birthstones) {
	birthstones[key].key = key;
}

module.exports = new CommandInterface({
	alias: ['birthstone', 'bstone', 'bsn'],

	args: '',

	desc: `${desc}\n\nThis command was created by ${ownersString}`,

	example: [],

	related: [],

	permissions: ['sendMessages'],

	group: ['patreon'],

	cooldown: 15000,

	execute: async function () {
		if (!this.args.length) {
			display.bind(this)(this);
			this.setCooldown(5);
		} else {
			if (!owners.includes(this.msg.author.id)) {
				this.errorMsg(', only the owner of this command can give items!', 3000);
				this.setCooldown(5);
				return;
			}
			let user = this.getMention(this.args[1]);
			if (!user) {
				user = await this.fetch.getMember(this.msg.channel.guild, this.args[1]);
				if (!user) {
					this.errorMsg(', Invalid syntax! Please tag a user!', 3000);
					this.setCooldown(5);
					return;
				}
			}
			if (this.args[0] === 'reset') {
				reset.bind(this)(user);
				this.setCooldown(5);
				return;
			}
			let birthstone = birthstones[this.args[0].toLowerCase()];
			if (!birthstone) {
				this.errorMsg(', Invalid syntax! Please mention a birthstone!', 3000);
				this.setCooldown(5);
				return;
			}

			give.bind(this)(birthstone, user);
		}
	},
});

async function reset(user) {
	await this.redis.hdel('data_' + user.id, data);
	this.replyMsg(this.config.emoji.gear, `, successfully reset gemstones for ${user.username}`);
}

async function getStones(id) {
	const stones = JSON.parse((await this.redis.hget('data_' + id, data)) || '{}');
	for (let key in birthstones) {
		if (!stones[key]) {
			stones[key] = 0;
		}
	}
	return stones;
}

async function display() {
	const stones = await getStones.bind(this)(this.msg.author.id);
	let msg = '';
	let count = 0;
	for (let key in stones) {
		if (stones[key]) {
			msg += birthstones[key].emoji + this.global.toSmallNum(stones[key]) + ' ';
			count++;
			if (count % 7 == 0) {
				msg += '\n';
			}
		}
	}
	if (count === 0) {
		msg = 'You do not have any birthstones.';
	}
	const header =
		'<a:dot1:1584599438440140951> <a:heart_1893:1584599553863192606> <a:arrow1:1584599167827706007> 𝔹𝕚𝕣𝕥𝕙𝕤𝕥𝕠𝕟𝕖𝕤 <a:arrow2:1584599171439136980> <a:heart_1893:1584599553863192606> <a:dot1:1584599438440140951>\n<:dash_4322:1584599380827308195> <a:dot2:1584599441527017608> <:arrow3:1584599175721648289> <a:dot2:1584599441527017608> <:arrow4:1584599181576638554> <a:dot2:1584599441527017608> <:dash_4322:1584599380827308195> <a:dot2:1584599441527017608> <:arrow3:1584599175721648289> <a:dot2:1584599441527017608> <:arrow4:1584599181576638554> <:dash_4322:1584599380827308195>\n';

	this.send(header + msg);
}

async function give(birthstone, user) {
	const stones = await getStones.bind(this)(user.id);
	stones[birthstone.key]++;
	await this.redis.hset('data_' + user.id, data, JSON.stringify(stones));
	this.send(`${birthstone.emoji} **| ${user.username}**, ${birthstone.text}`);
}
