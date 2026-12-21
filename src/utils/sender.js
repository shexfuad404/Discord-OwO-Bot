/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

let client, global;
const DEFAULT_EMBED_COLOR = 0x6366f1; // Modern Indigo
const logChannel = '739393782805692476';
const modLogChannel = '471579186059018241';

/**
 * Sends a msg to channel
 */
exports.send = function (msg) {
	return function (content, del, file, opt) {
		let maxLength = 2000;
		let maxSends = 16;
		let sendCount = 0;
		if (typeof content === 'string' && content.length >= maxLength) {
			let prepend = '';
			let append = '';
			if (opt && opt.split) {
				prepend = opt.split.prepend ? opt.split.prepend : '';
				append = opt.split.append ? opt.split.append : '';
			}
			let fragments = content.split('\n');
			let total = content.startsWith(prepend) ? '' : prepend;
			for (let i in fragments) {
				if (sendCount >= maxSends) {
					// Cap splits
				} else if (total.length + fragments[i].length + append.length >= maxLength) {
					if (total === '') {
						return createMessage(msg, 'ERROR: The message is too long to send');
					} else {
						createMessage(msg, total.endsWith(append) ? total : total + append);
						total = prepend + fragments[i];
						sendCount++;
					}
				} else {
					total += '\n' + fragments[i];
				}
			}
			if (total !== '') {
				return createMessage(msg, total);
			}
		} else if (del) return createMessage(msg, content, file, del);
		else return createMessage(msg, content, file);
	};
};

async function createMessage(msg, content, file, del, opt = {}) {
	content = cleanContent(content);
	if (msg.interaction) {
		msg.ignoreDefer = true;
		if (opt.ephemeral) content.flags = 64;
		let returnMsg = await msg.createMessage(content, file, del);
		return (
			returnMsg || {
				id: msg.id,
				channel: msg.channel,
				edit: (nextContent, nextFile) => {
					nextContent = cleanContent(nextContent);
					msg.editOriginalMessage(nextContent, nextFile);
				},
			}
		);
	} else {
		const channel = msg.channel.createMessage ? msg.channel : await msg.author.getDMChannel();
		if (del) {
			const sentMsg = await channel.createMessage(content, file);
			setTimeout(() => {
				sentMsg.delete().catch(() => {
					console.error(`[${sentMsg.id}] Failed to delete message`);
				});
			}, del);
			return sentMsg;
		} else {
			return channel.createMessage(content, file);
		}
	}
}

/**
 * Sends a reply msg to channel
 */
exports.reply = function (msg) {
	return function (emoji, content, del, file, opt) {
		let username = global.getName(this.opt?.author || msg.member || msg.author);
		let tempContent = {};
		if (typeof content === 'string') tempContent.content = `**${emoji} | ${username}**${content}`;
		else {
			tempContent = { ...content };
			tempContent.content = `**${emoji} | ${username}**${content.content || ''}`;
		}

		if (typeof content === 'string' && tempContent.content.length >= 2000) {
			content = tempContent.content;
			let split = content.split('\n');
			let total = '';
			for (let i in split) {
				if (total.length + split[i].length >= 2000) {
					if (total === '') {
						return createMessage(msg, 'ERROR: The message is too long to send', null, null, opt);
					} else {
						createMessage(msg, total, null, null, opt);
						total = split[i];
					}
				} else {
					total += '\n' + split[i];
				}
			}
			if (total !== '') {
				return createMessage(msg, total, null, null, opt);
			}
		} else if (del) return createMessage(msg, tempContent, file, del, opt);
		else return createMessage(msg, tempContent, file, null, opt);
	};
};

/**
 * Sends an error msg to channel
 */
exports.error = function (errorEmoji, msg) {
	return function (content, del, file, opt) {
		let username = global.getName(this.opt?.author || msg.member || msg.author);
		let emoji = errorEmoji;
		let tempContent = {};
		if (typeof content === 'string') {
			tempContent.content = `**${emoji} | ${username}**${content}`;
		} else {
			tempContent = { ...content };
			tempContent.content = `**${emoji} | ${username}**${content.content || ''}`;
		}

		if (del) return createMessage(msg, tempContent, file, del, opt);
		else return createMessage(msg, tempContent, file, null, opt);
	};
};

/**
 * DM a user
 */
exports.msgUser = async function (id, msg) {
	id = id.match(/[0-9]+/)[0];
	let channel;
	try {
		channel = await client.getDMChannel(id);
	} catch (err) {
		return;
	}
	let user = await channel.recipient;
	try {
		if (channel) await channel.createMessage(cleanContent(msg));
	} catch (err) {
		return {
			dmError: true,
			id: user.id,
			username: user.username,
			globalname: user.globalname,
			discriminator: user.discriminator,
		};
	}

	return user;
};

exports.msgChannel = async function (channel, msg, options) {
	if (!msg || !channel) return;
	channel = channel.match(/[0-9]+/)[0];
	let message = await client.createMessage(channel, cleanContent(msg));

	if (options && options.react) {
		for (let i in options.react) {
			await message.addReaction(options.react[i]);
		}
	}

	return message;
};

exports.msgLogChannel = async function (msg) {
	if (!msg) return;
	client.createMessage(logChannel, cleanContent(msg));
};

exports.msgModLogChannel = async function (msg) {
	if (!msg) return;
	client.createMessage(modLogChannel, cleanContent(msg));
};

exports.editMsg = async function (cid, mid, msg) {
	if (!msg || !mid || !cid) return;
	client.editMessage(cid, mid, cleanContent(msg));
};

exports.init = function (main) {
	client = main.bot;
	global = main.global;
};

function scrubBrandText(text) {
	if (typeof text !== 'string' || !text) return text;
	// Protect custom emoji tokens, URLs, and cowoncy before scrubbing brand mentions
	const saved = [];
	const hold = (match) => {
		const token = `__UMU_HOLD_${saved.length}__`;
		saved.push(match);
		return token;
	};
	let out = text
		.replace(/<a?:[A-Za-z0-9_]+:[0-9]+>/g, hold)
		.replace(/https?:\/\/\S+/g, hold)
		.replace(/cowoncy/gi, hold);

	out = out
		.replace(/OwO\s*Bot/gi, 'UmU Bot')
		.replace(/owodex/gi, 'umudex')
		.replace(/owoify/gi, 'umuify')
		.replace(/\bOwO\b/g, 'UmU')
		.replace(/\bOWO\b/g, 'UMU')
		.replace(/\bowo\b/g, 'umu');

	return out.replace(/__UMU_HOLD_(\d+)__/g, (_, idx) => saved[Number(idx)]);
}

function modernizeEmbed(rawEmbed) {
	if (!rawEmbed || typeof rawEmbed !== 'object') return rawEmbed;
	const embed = { ...rawEmbed };

	// Apply refreshed Indigo palette when no color or old legacy purple/lime/red is used
	if (embed.color === undefined || embed.color === null || embed.color === 8240363) {
		embed.color = DEFAULT_EMBED_COLOR;
	} else if (embed.color === 65280) {
		embed.color = 0x22c55e; // Emerald
	} else if (embed.color === 16711680) {
		embed.color = 0xef4444; // Rose Red
	} else if (embed.color === 6381923) {
		embed.color = 0x64748b; // Slate
	}

	if (embed.title) embed.title = scrubBrandText(embed.title);
	if (embed.description) embed.description = scrubBrandText(embed.description);

	if (embed.author && typeof embed.author === 'object') {
		embed.author = {
			...embed.author,
			name: embed.author.name ? scrubBrandText(embed.author.name) : embed.author.name,
		};
	}

	if (Array.isArray(embed.fields)) {
		embed.fields = embed.fields.map((f) => ({
			...f,
			name: f?.name ? scrubBrandText(f.name) : f?.name,
			value: f?.value ? scrubBrandText(f.value) : f?.value,
		}));
	}

	if (embed.footer && typeof embed.footer === 'object') {
		const footerText = embed.footer.text ? scrubBrandText(embed.footer.text) : '';
		embed.footer = {
			...embed.footer,
			text: footerText.includes('UmU Bot')
				? footerText
				: footerText
					? `UmU Bot • ${footerText}`
					: 'UmU Bot',
		};
	} else {
		embed.footer = {
			text: 'UmU Bot',
			icon_url: client?.user?.avatarURL || undefined,
		};
	}

	if (!embed.timestamp) {
		embed.timestamp = new Date().toISOString();
	}

	return embed;
}

function cleanContent(content) {
	let tempContent;
	if (typeof content === 'string') {
		tempContent = { content: scrubBrandText(content) };
	} else {
		tempContent = { ...content };
		if (typeof tempContent.content === 'string') {
			tempContent.content = scrubBrandText(tempContent.content);
		}
	}
	if (tempContent.embed) {
		tempContent.embeds = [tempContent.embed];
		delete tempContent.embed;
	}
	if (Array.isArray(tempContent.embeds)) {
		tempContent.embeds = tempContent.embeds.map(modernizeEmbed);
	}
	return tempContent;
}
