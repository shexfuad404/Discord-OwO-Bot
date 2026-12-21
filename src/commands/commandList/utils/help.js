/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');
const battleHelpUtil = require('../battle/util/battleHelpUtil.js');
const canvasEngine = require('../../../utils/canvasEngine.js');
const emotes = require('../../../data/emotes.json');

let sEmotes = [];
for (let key in emotes.sEmote) sEmotes.push(key);
sEmotes = '`' + sEmotes.join('` `') + '`';

let uEmotes = [];
for (let key in emotes.uEmote) uEmotes.push(key);
uEmotes.pop();
uEmotes.pop();
uEmotes = '`' + uEmotes.join('` `') + '`';

module.exports = new CommandInterface({
	alias: ['help', 'commands', 'cmds'],

	args: '{command}',

	desc: 'Display the UmU Bot command center with a visual guide, or inspect a specific command.',

	example: ['umu help', 'umu help miner', 'umu help addcash'],

	permissions: ['sendMessages', 'embedLinks', 'attachFiles'],

	group: ['utility'],

	related: ['umu stats', 'umu invite'],

	appCommands: [
		{
			name: 'help',
			type: 1,
			description: 'UmU, do you need some help~?',
			integration_types: [0, 1],
			contexts: [0, 1, 2],
		},
	],

	cooldown: 1500,
	half: 100,
	six: 500,

	execute: async function (p) {
		if (!p.args || p.args.length === 0) {
			await display(p);
		} else {
			const query = String(p.args[0]).toLowerCase();
			const command = p.aliasToCommand[query];
			switch (command) {
				case 'battle':
				case 'team':
					await battleHelpUtil.help(p, 0);
					break;
				case 'weapon':
					await battleHelpUtil.help(p, 2);
					break;
				case 'crate':
					await battleHelpUtil.help(p, 1);
					break;
				case 'battlesetting':
					await battleHelpUtil.help(p, 5);
					break;
				case 'weaponshard':
					await battleHelpUtil.help(p, 6);
					break;
				default:
					await describe(p, p.send, query, p.commands[command]);
			}
		}
	},
});

async function display(p) {
	const prefix = p.config.prefix || 'umu';
	const isOwner = String(p.msg.author.id) === String(p.config.owner || '');
	const totalCommands = Object.keys(p.commands || {}).length;

	const bannerBuffer = canvasEngine.generateHelpBanner({
		prefix,
		accent: '#6366f1',
		accent2: '#22d3ee',
		totalCommands: `${totalCommands}`,
	});

	const fields = [
		{
			name: '💰 Economy & Shop',
			value: '`cash` `cowoncy` `give` `daily` `vote` `quest` `checklist` `shop` `buy`',
			inline: false,
		},
		{
			name: '🎲 Gambling & Games',
			value: '`miner` `box` `slots` `coinflip` `blackjack` `lottery`',
			inline: false,
		},
		{
			name: '🐾 Animals & Battle',
			value:
				'`hunt` `zoo` `umudex` `sell` `sacrifice` `battle` `team` `weapon` `crate` `lootbox` `inv` `equip` `autohunt` `rename` `dismantle`',
			inline: false,
		},
		{
			name: '✨ Social & Profile',
			value:
				'`profile` `level` `marry` `cookie` `ship` `pray` `curse` `wallpaper` `umuify` `avatar` `emoji`',
			inline: false,
		},
		{
			name: '😂 Fun & Memes',
			value:
				'`8b` `define` `gif` `pic` `translate` `roll` `choose` `bell` `drake` `slapcar` `isthisa` `spongebobchicken` `distractedbf` `communismcat` `eject` `emergencymeeting` `headpat` `tradeoffer` `waddle`',
			inline: false,
		},
		{
			name: '🎭 Emotes & Actions',
			value: `${sEmotes}\n${uEmotes} \`bully\``,
			inline: false,
		},
		{
			name: '🔧 Utility & Rankings',
			value:
				'`top` `my` `ping` `stats` `prefix` `rules` `invite` `link` `disable` `censor` `color` `math` `shards` `announcement` `suggest`',
			inline: false,
		},
	];

	if (isOwner) {
		fields.push({
			name: '👑 Owner Commands',
			value:
				'`addcash` `setcash` `ban` `lift` `bancommand` `liftcommand` `pausebot` `echo` `resetcowoncy` `resetumu` `deleteuser` `giveall` `eval`',
			inline: false,
		});
	}

	const embed = {
		description:
			`Welcome to **UmU Bot**! Prefix is **\`${prefix}\`** (both \`UmU\` and \`umu\` work).\n` +
			`Use **\`${prefix} help <command>\`** for examples & details • [Invite Bot](${p.config.invitelink})`,
		color: p.config.embed_color,
		image: { url: 'attachment://help.png' },
		fields,
		footer: {
			text: `UmU Bot • ${totalCommands} commands loaded`,
			icon_url: p.client.user?.avatarURL || undefined,
		},
		timestamp: new Date().toISOString(),
	};

	await p.send({ embeds: [embed] }, null, { file: bannerBuffer, name: 'help.png' });
}

async function describe(p, send, commandName, command) {
	if (!command) {
		return send(`**🚫 |** Could not find command \`${commandName}\` :c`);
	}
	const prefix = p.config.prefix || 'umu';
	let desc = command.desc || 'No description available.';
	const ids = desc.match(/\?[0-9]+\?/g);
	for (let i in ids) {
		const descID = ids[i].match(/[0-9]+/);
		const tempUser = await p.fetch.getUser(descID[0]);
		desc = desc.replace('?' + descID + '?', tempUser ? tempUser.username : 'A User');
	}

	const usage = `\`${prefix} ${commandName}${command.args ? ' ' + command.args : ''}\``;
	const fields = [{ name: 'Usage', value: usage, inline: false }];

	if (command.alias && command.alias.length > 1) {
		fields.push({
			name: 'Aliases',
			value: command.alias.map((a) => `\`${a}\``).join(' '),
			inline: true,
		});
	}
	if (command.example && command.example.length > 0) {
		fields.push({
			name: 'Examples',
			value: command.example.map((e) => `\`${e}\``).join('\n'),
			inline: false,
		});
	}
	if (command.related && command.related.length > 0) {
		fields.push({
			name: 'Related',
			value: command.related.map((r) => `\`${r}\``).join(' '),
			inline: true,
		});
	}

	const embed = {
		title: `📖 Command: ${prefix} ${commandName}`,
		description: desc,
		color: p.config.embed_color,
		fields,
		footer: {
			text: 'UmU Bot • Remove brackets • [] = optional • {} = user input',
			icon_url: p.client.user?.avatarURL || undefined,
		},
		timestamp: new Date().toISOString(),
	};
	await send({ embeds: [embed] });
}
