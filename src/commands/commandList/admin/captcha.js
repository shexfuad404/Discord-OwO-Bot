/*
 * UmU Bot for Discord
 * Copyright (C) 2019 Christopher Thai
 * This software is licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
 * For more information, see README.md and LICENSE
 */

const CommandInterface = require('../../CommandInterface.js');

let captcha;
try {
	captcha = require('../../../../../tokens/captcha.js');
} catch {
	captcha = null;
}

module.exports = new CommandInterface({
	alias: ['captcha'],

	owner: true,

	execute: async function (p) {
		if (!captcha || typeof captcha.gen !== 'function') {
			return p.errorMsg(' Captcha module is not configured on this instance.');
		}
		const opts = {};
		if (p.args[0] == 'link') {
			opts.forceUrl = true;
		} else if (p.args[0] == 'image') {
			opts.noUrl = true;
		}
		let { url, text, buffer } = await captcha.gen(opts, p.msg.author);
		if (url) {
			p.send(url);
		} else {
			p.send(text, null, { file: buffer, name: 'captcha.png' });
		}
	},
});
