/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');
const alterCowoncy = require('../patreon/alterCowoncy.js');
const wallet = require('../gamble/gambleWallet.js');

module.exports = new CommandInterface({
	alias: ['cowoncy', 'money', 'currency', 'cash', 'credit', 'balance'],

	args: '',

	desc: 'Check your cowoncy balance! You can earn more cowoncy through dailies, voting, and games!',

	example: ['umu cash', 'umu balance'],

	related: ['umu give', 'umu daily', 'umu miner', 'umu box'],

	permissions: ['sendMessages'],

	group: ['economy'],

	cooldown: 5000,
	half: 100,
	six: 500,

	execute: async function () {
		const rawMoney = await wallet.getBalance(this, this.msg.author.id);
		const money = this.global.toFancyNum(rawMoney);
		let text = `${
			this.config.emoji.cowoncy
		} **| ${this.getName()}**, you currently have **__${money}__ cowoncy!**`;

		text = await alterCowoncy.alter(this, this.msg.author.id, text, {
			user: this.msg.author,
			money: money,
		});

		await this.send(text);
	},
});
