/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');

const patreonUtil = require('../patreon/utils/patreonUtil.js');

const checkId = 'supporter_check';

module.exports = new CommandInterface({
	alias: ['patreon', 'donate', 'support', 'supporter'],

	args: '',

	desc: 'Support UmU Bot to unlock special benefits!',

	example: [],

	related: [],

	permissions: ['sendMessages', 'embedLinks'],

	group: ['utility'],

	cooldown: 10000,
	half: 80,
	six: 500,

	execute: async function (p) {
		delete p.msg.author.supporterRank;
		const supporter = await patreonUtil.getSupporterRank(p, p.msg.author);

		let content = createContent.bind(this)(supporter);
		const msg = await p.send(content);

		let filter = (componentName, user) =>
			componentName === checkId && user.id === this.msg.author.id;
		let collector = this.interactionCollector.create(msg, filter, {
			time: 900000,
		});

		collector.on('collect', async (component, user, ack, err, value, entitlements) => {
			collector.stop();
			if (entitlements && entitlements.length) {
				for (let i in entitlements) {
					await patreonUtil.handleDiscordUpdate.bind(this)(entitlements[i]);
				}
			}
			delete p.msg.author.supporterRank;
			const supporter = await patreonUtil.getSupporterRank(p, p.msg.author);
			let content = createContent.bind(this)(supporter);
			content.components[0].components[2].disabled = true;
			ack(content);
		});

		collector.on('end', async () => {
			if (content.components[0].components[2]) {
				content.components[0].components[2].disabled = true;
			}
			msg.edit(content);
		});
	},
});

function createContent(supporter) {
	let stat = 'Join today for special animals and benefits!';
	const timestamp = this.global.toDiscordTimestamp(new Date(supporter.endTime), 'f');
	if (supporter.benefitRank >= 3) {
		stat = 'You are currently a **Supporter+**!';
		stat += '\n**<:blank:1584595081044689029> |** until: **' + timestamp + '**';
	} else if (supporter.benefitRank >= 1) {
		stat = 'You are currently a **Supporter**!';
		stat += '\n**<:blank:1584595081044689029> |** until: **' + timestamp + '**';
	}

	let content = `**${this.config.emoji.umu.woah} |** Support **UmU Bot** for special benefits!\n**${this.config.emoji.blank} |** ${stat}`;
	content += `\n**${this.config.emoji.blank} |** Check your subscription status below.`;
	const components = [
		{
			type: 1,
			components: [
				{
					type: 2,
					label: 'Invite UmU Bot',
					style: 5,
					url: this.config.invitelink,
				},
				{
					type: 2,
					label: 'UmU Help',
					style: 5,
					url: this.config.guildlink,
				},
				{
					type: 2,
					label: 'Check Subscription',
					custom_id: checkId,
					style: 1,
					emoji: {
						id: null,
						name: this.config.emoji.magnify,
					},
				},
			],
		},
	];
	return { content, components };
}
