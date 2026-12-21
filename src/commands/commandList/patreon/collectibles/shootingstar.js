/*
 * UmU Bot for Discord
 * Copyright (C) 2023 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const Collectible = require('./CollectibleInterface.js');

class ShootingStar extends Collectible {
	constructor() {
		super();

		this.key = 'shootingstar';
		this.alias = ['shootingstar', 'ss'];
		this.emoji = '<a:shootingstar:1584599999692546129>';
		this.owners = [
			'370709798020448257',
			'412812867348463636',
			'692146302284202134',
			'417214768970203136',
			'606142158067597332',
		];
		this.fullControl = true;
		this.ownerOnly = true;
		this.giveAmount = 1;
		this.description = `Give out a shooting star!\n\nMerge two shooting stars with \`umu shootingstar unite\`!`;
		this.displayMsg =
			'**<a:purplestar:1584599871825121532><a:pinkstar:1584599826522312794> Make a wish! <a:purplestar:1584599871825121532><a:pinkstar:1584599826522312794>' +
			'\n✧<:dash_3825:1584599387861024892><:dash_3825:1584599387861024892><:dash_3825:1584599387861024892><:dash_3825:1584599387861024892><:dash_3825:1584599387861024892><:dash_3825:1584599387861024892><:dash_3825:1584599387861024892>✧' +
			'\n?emoji? Shooting stars: ?count?' +
			'\n?mergeEmoji? Wishes: ?mergeCount?**';
		this.brokeMsg = ', you do not have any Shooting Stars! >:c';
		this.giveMsg =
			'<:starfrens:1584600058186436681> ooh, your **wish** <a:glitter:1584599528538116147> came true! the universe has listened to your dream, you got **1 shooting star**! ?emoji?';

		this.failChance = 0.2;
		this.failMsg =
			'**<:starfrens:1584600058186436681> Sadly...maybe a dream is just meant to be a dream <a:pinkstars:1584599837897134090>**';

		this.hasManualMerge = true;
		this.manualMergeData = 'shootingstar_wish';
		this.manualMergeCommands = ['unite'];
		this.mergeNeeded = 2;
		this.mergeEmoji = '<a:pinkheart:1584599822193655818>';
		this.mergeMsg =
			'<a:shootingstar:1584599999692546129> 2 **shooting stars** have turned into 1 **wish**. <a:pinkheart:1584599822193655818>Dream on, my dear friend, and your wishes will be fulfilled <a:moon_3107:1584599729252335819>';

		this.init();
	}

	async checkFailed(p, user) {
		if (typeof this.failChance !== 'number' || this.failChance <= 0) return false;
		if (!this.owners.includes(user.id) && Math.random() <= this.failChance) {
			const msg = await this.getFailMsg(p, user);
			p.send(msg);
			return true;
		}
		return false;
	}
}

module.exports = new ShootingStar();
