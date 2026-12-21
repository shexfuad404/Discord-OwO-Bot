/*
 * UmU Bot for Discord
 * Copyright (C) 2022 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const Collectible = require('./CollectibleInterface.js');

class Lxv extends Collectible {
	constructor() {
		super();

		this.key = 'lxv';
		this.dataOverride = 'lxv2';
		this.emoji = '<:822377757958340640:1584599126551699599>';
		this.owners = ['412812867348463636'];
		this.fullControl = true;
		this.ownerOnly = true;
		this.giveAmount = 2;
		this.description =
			'Make sure to give Hedge some love, and he might bring you a gift!\nOnly given out in lovesick. A server for UmU, anigame and ERPG grinders! .gg/lxv';
		this.displayMsg =
			"<:846997443278274610:1584599138186698914> **| ?user?**, you currently have ?count? ?emoji? lxv. Don't forget to take care of them!\n<:1039236830022868992:1584599115688317020> **|** Hedge has collected ?mergeCount? **lovesick** for you!";
		this.brokeMsg = ', you do not have any Lxv! >:c';
		this.giveMsg =
			"<:822030768981016577:1584599122923753482> **| ?receiver?**, you were walking around and **?giver?** surprised you with 2 lxv!\n?blank? **|** Remember to take care of them! or they'll run away <:821431807425642567:1584599119425573000>";

		this.hasManualMerge = true;
		this.manualMergeCommands = ['pet'];
		this.mergeNeeded = 0;
		this.mergeEmoji = '<:822377757958340640:1584599126551699599>';
		this.mergeMsg =
			'?emoji? **|** ?user? pats Hedge. In excitement both of them dig around..\n<:1039236830022868992:1584599115688317020> **|** and they found 1 **lovesick**! ';
		this.manualMergeData = 'lovesick';

		this.init();
	}

	async getDisplayMsg(p, args, _msgOverride) {
		let reset = await p.redis.hget(`data_${p.msg.author.id}`, `${this.data}_reset`);
		let afterMid = p.dateUtil.afterMidnight(reset);
		let msg =
			'<:847033688302551061:1584599145614680064> **| ?user?**, you currently have ?count? ?emoji? lxv. You have taken care of it for today!\n<:1039236830022868992:1584599115688317020> **|** Hedge has collected ?mergeCount? **lovesick** for you!';
		if (afterMid.after) {
			if (afterMid.withinDay) {
				msg =
					"<:846997443278274610:1584599138186698914> **| ?user?**, you currently have ?count? ?emoji? lxv. Don't forget to take care of them!\n<:1039236830022868992:1584599115688317020> **|** Hedge has collected ?mergeCount? **lovesick** for you!";
			} else {
				if (args.count > 0) {
					await p.redis.hincrby(`data_${p.msg.author.id}`, this.data, -1);
					args.count -= 1;
					await p.redis.hset(`data_${p.msg.author.id}`, `${this.data}_reset`, afterMid.now);
					msg =
						"<:846997478246318080:1584599142087401712> **| ?user?**, you currently have ?count? ?emoji? lxv. One of them ran away because you didn't take care of it..." +
						'\n<:1039236830022868992:1584599115688317020> **|** Hedge has collected ?mergeCount? **lovesick** for you!';
				} else {
					msg =
						"<:846997443278274610:1584599138186698914> **| ?user?**, you currently have ?count? ?emoji? lxv. Don't forget to take care of them!" +
						'\n<:1039236830022868992:1584599115688317020> **|** Hedge has collected ?mergeCount? **lovesick** for you!';
				}
			}
		}
		return super.getDisplayMsg(p, args, msg);
	}

	async manualMerge(p) {
		const { redis, msg } = p;
		let count = (await p.redis.hget(`data_${p.msg.author.id}`, this.data)) || 0;
		if (parseInt(count) <= 0) {
			p.errorMsg(', You need at least one lxv to pet the hedge!');
			return;
		}

		if (!this.owners.includes(p.msg.author.id)) {
			let reset = await redis.hget(`data_${msg.author.id}`, `${this.data}_reset`);
			let afterMid = p.dateUtil.afterMidnight(reset);
			if (!afterMid.after) {
				p.errorMsg(', Please come back tomorrow! Hedge is asleep.');
				return;
			}
			await redis.hset(`data_${msg.author.id}`, `${this.data}_reset`, afterMid.now);
		} else {
			super.manualMerge(p);
			p.setCooldown(10);
			return;
		}

		if (Math.random() < 0.03) {
			super.manualMerge(p);
		} else {
			p.send(
				`${this.emoji} **| ${p.getName()}** pats the hedge. But it seems to have made them mad...` +
					'\n<:826054135518199818:1584599133140946964> **|** They are very angry now. Mind your fingers!'
			);
		}
	}
}

module.exports = new Lxv();
