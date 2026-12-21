/*
 * UmU Bot for Discord — Local Canvas Image Engine (@napi-rs/canvas)
 * Replaces external GEN_API_HOST service and native node-canvas with
 * prebuilt @napi-rs/canvas rendering + optional Cloudflare R2 storage.
 */

const crypto = require('crypto');
const { Canvas, createCanvas, Image, loadImage } = require('@napi-rs/canvas');
const r2Storage = require('./r2Storage.js');

const FONT_STACK = 'sans-serif';

function sanitizeText(val, fallback = '', maxLen = 64) {
	if (val === undefined || val === null) return fallback;
	return String(val)
		.replace(/[\r\n\t]+/g, ' ')
		.trim()
		.slice(0, maxLen) || fallback;
}

function safeHex(val, fallback = '#6366f1') {
	if (typeof val !== 'string') return fallback;
	const trimmed = val.trim();
	if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
	if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return '#' + trimmed;
	return fallback;
}

function roundRect(ctx, x, y, w, h, r) {
	const radius = Math.min(r, w / 2, h / 2);
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.arcTo(x + w, y, x + w, y + h, radius);
	ctx.arcTo(x + w, y + h, x, y + h, radius);
	ctx.arcTo(x, y + h, x, y, radius);
	ctx.arcTo(x, y, x + w, y, radius);
	ctx.closePath();
}

function drawBackdrop(ctx, w, h, accent = '#6366f1', accent2 = '#ec4899') {
	const grad = ctx.createLinearGradient(0, 0, w, h);
	grad.addColorStop(0, '#0f172a');
	grad.addColorStop(0.55, '#1e1b4b');
	grad.addColorStop(1, '#111827');
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, w, h);

	// Soft corner glow accents
	const glow1 = ctx.createRadialGradient(w * 0.15, h * 0.1, 10, w * 0.15, h * 0.1, w * 0.45);
	glow1.addColorStop(0, accent + '55');
	glow1.addColorStop(1, accent + '00');
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, w, h);

	const glow2 = ctx.createRadialGradient(w * 0.9, h * 0.85, 10, w * 0.9, h * 0.85, w * 0.4);
	glow2.addColorStop(0, accent2 + '44');
	glow2.addColorStop(1, accent2 + '00');
	ctx.fillStyle = glow2;
	ctx.fillRect(0, 0, w, h);

	// Outer subtle border
	ctx.strokeStyle = 'rgba(255,255,255,0.12)';
	ctx.lineWidth = 2;
	roundRect(ctx, 1, 1, w - 2, h - 2, 18);
	ctx.stroke();
}

function drawProgressBar(ctx, x, y, w, h, ratio, colorStart, colorEnd) {
	const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
	ctx.fillStyle = 'rgba(255,255,255,0.12)';
	roundRect(ctx, x, y, w, h, h / 2);
	ctx.fill();

	if (clamped > 0.01) {
		const fillGrad = ctx.createLinearGradient(x, y, x + w, y);
		fillGrad.addColorStop(0, colorStart);
		fillGrad.addColorStop(1, colorEnd);
		ctx.fillStyle = fillGrad;
		roundRect(ctx, x, y, Math.max(h, w * clamped), h, h / 2);
		ctx.fill();
	}
}

function extractDisplayText(val, fallback = '0', maxLen = 20) {
	if (val === undefined || val === null) return fallback;
	if (typeof val === 'object') {
		return sanitizeText(val.text ?? val.name ?? val.value ?? fallback, fallback, maxLen);
	}
	return sanitizeText(val, fallback, maxLen);
}

function drawGlassCard(ctx, x, y, w, h, r = 14, borderColor = 'rgba(255,255,255,0.12)') {
	ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
	roundRect(ctx, x, y, w, h, r);
	ctx.fill();
	ctx.strokeStyle = borderColor;
	ctx.lineWidth = 1.25;
	ctx.stroke();
}

function drawSubtleDotGrid(ctx, w, h) {
	ctx.fillStyle = 'rgba(255,255,255,0.035)';
	for (let y = 26; y < h; y += 28) {
		for (let x = 26; x < w; x += 28) {
			ctx.beginPath();
			ctx.arc(x, y, 1.1, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}

function drawPill(ctx, x, y, text, bgColor, textColor, borderColor) {
	ctx.font = `700 12px ${FONT_STACK}`;
	const tw = ctx.measureText(text).width;
	const pw = tw + 22;
	const ph = 24;
	ctx.fillStyle = bgColor;
	roundRect(ctx, x, y, pw, ph, 12);
	ctx.fill();
	if (borderColor) {
		ctx.strokeStyle = borderColor;
		ctx.lineWidth = 1;
		ctx.stroke();
	}
	ctx.fillStyle = textColor;
	ctx.textAlign = 'left';
	ctx.textBaseline = 'middle';
	ctx.fillText(text, x + 11, y + ph / 2 + 0.5);
	return pw;
}

async function fetchSafeAvatarImage(avatarURL) {
	if (!avatarURL || typeof avatarURL !== 'string') return null;
	if (!/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\//i.test(avatarURL)) return null;
	try {
		const axios = require('axios');
		const res = await axios.get(avatarURL, {
			responseType: 'arraybuffer',
			timeout: 3000,
			maxContentLength: 2 * 1024 * 1024,
		});
		return await loadImage(Buffer.from(res.data));
	} catch {
		return null;
	}
}

async function generateProfileCard(info = {}, avatarImg = null) {
	const w = 900;
	const h = 460;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	const accent = safeHex(info.theme?.accent || info.theme?.name_color, '#6366f1');
	const accent2 = safeHex(info.theme?.accent2, '#22d3ee');

	// Deep layered obsidian backdrop
	const bgGrad = ctx.createLinearGradient(0, 0, w, h);
	bgGrad.addColorStop(0, '#070b18');
	bgGrad.addColorStop(0.5, '#0f162e');
	bgGrad.addColorStop(1, '#0b1121');
	ctx.fillStyle = bgGrad;
	ctx.fillRect(0, 0, w, h);

	drawSubtleDotGrid(ctx, w, h);

	// Ambient corner glows
	const orb1 = ctx.createRadialGradient(130, 70, 12, 130, 70, 320);
	orb1.addColorStop(0, accent + '66');
	orb1.addColorStop(1, accent + '00');
	ctx.fillStyle = orb1;
	ctx.fillRect(0, 0, w, h);

	const orb2 = ctx.createRadialGradient(w - 110, h - 70, 12, w - 110, h - 70, 340);
	orb2.addColorStop(0, accent2 + '48');
	orb2.addColorStop(1, accent2 + '00');
	ctx.fillStyle = orb2;
	ctx.fillRect(0, 0, w, h);

	// Top gradient banner strip
	ctx.save();
	roundRect(ctx, 20, 20, w - 40, h - 40, 22);
	ctx.clip();

	const bannerGrad = ctx.createLinearGradient(0, 0, w, 145);
	bannerGrad.addColorStop(0, accent + 'bb');
	bannerGrad.addColorStop(0.55, '#312e81cc');
	bannerGrad.addColorStop(1, accent2 + '99');
	ctx.fillStyle = bannerGrad;
	ctx.fillRect(20, 20, w - 40, 118);

	// Subtle sheen stripe across banner
	const sheen = ctx.createLinearGradient(0, 20, 0, 138);
	sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
	sheen.addColorStop(1, 'rgba(7,11,24,0.68)');
	ctx.fillStyle = sheen;
	ctx.fillRect(20, 20, w - 40, 118);
	ctx.restore();

	// Outer glass frame
	ctx.strokeStyle = 'rgba(255,255,255,0.16)';
	ctx.lineWidth = 1.5;
	roundRect(ctx, 20, 20, w - 40, h - 40, 22);
	ctx.stroke();

	// Safe extracted text values (fixes [object Object] bugs)
	const name = sanitizeText(info.user?.name || info.name, 'UmU Player', 24);
	const title = sanitizeText(info.user?.title || info.title, 'An UmU Bot User', 38);
	const about = sanitizeText(
		info.user?.about || info.aboutme || info.about,
		"I'm just a plain human.",
		76
	);
	const levelNum = Number(info.level?.lvl ?? info.level ?? 1);
	const currentXp = Math.max(0, Number(info.level?.currentxp ?? info.currentxp ?? 0));
	const maxXp = Math.max(1, Number(info.level?.maxxp ?? info.maxxp ?? 1000));
	const pct = Math.max(0, Math.min(100, Math.round((currentXp / maxXp) * 100)));

	const rankText = extractDisplayText(info.rank, '#1', 16);
	const cowoncyText = extractDisplayText(info.cowoncy, '0', 16);
	const cookieText = extractDisplayText(info.cookie ?? info.cookies, '0', 16);
	const partnerText = extractDisplayText(info.marriage, 'Single', 18);
	const teamName = sanitizeText(info.team?.name || info.teamName, 'No Team', 26);

	// Load avatar if URL provided and not pre-supplied
	const resolvedAvatar =
		avatarImg || (info.user?.avatarURL ? await fetchSafeAvatarImage(info.user.avatarURL) : null);

	// Avatar glowing ring
	const ax = 114;
	const ay = 132;
	const ar = 58;
	const ringGrad = ctx.createLinearGradient(ax - ar, ay - ar, ax + ar, ay + ar);
	ringGrad.addColorStop(0, accent);
	ringGrad.addColorStop(1, accent2);
	ctx.fillStyle = ringGrad;
	ctx.beginPath();
	ctx.arc(ax, ay, ar + 6, 0, Math.PI * 2);
	ctx.fill();

	ctx.fillStyle = '#0b1121';
	ctx.beginPath();
	ctx.arc(ax, ay, ar + 2, 0, Math.PI * 2);
	ctx.fill();

	ctx.save();
	ctx.beginPath();
	ctx.arc(ax, ay, ar - 1, 0, Math.PI * 2);
	ctx.clip();
	if (resolvedAvatar) {
		ctx.drawImage(resolvedAvatar, ax - ar, ay - ar, ar * 2, ar * 2);
	} else {
		const avFallback = ctx.createLinearGradient(ax - ar, ay - ar, ax + ar, ay + ar);
		avFallback.addColorStop(0, accent);
		avFallback.addColorStop(1, '#1e1b4b');
		ctx.fillStyle = avFallback;
		ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
		ctx.fillStyle = '#f8fafc';
		ctx.font = `700 48px ${FONT_STACK}`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(name.charAt(0).toUpperCase(), ax, ay + 2);
	}
	ctx.restore();

	// Small active indicator dot
	ctx.fillStyle = '#0b1121';
	ctx.beginPath();
	ctx.arc(ax + 42, ay + 42, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#22c55e';
	ctx.beginPath();
	ctx.arc(ax + 42, ay + 42, 8.5, 0, Math.PI * 2);
	ctx.fill();

	// Top-right badge row (Owner / Level)
	let badgeRightX = w - 48;
	ctx.font = `700 13px ${FONT_STACK}`;
	const lvlBadgeText = `LVL ${levelNum}`;
	const lvlBadgeW = ctx.measureText(lvlBadgeText).width + 26;
	drawPill(
		ctx,
		badgeRightX - lvlBadgeW,
		44,
		lvlBadgeText,
		'rgba(15,23,42,0.72)',
		'#f8fafc',
		'rgba(255,255,255,0.22)'
	);
	badgeRightX -= lvlBadgeW + 10;

	if (info.isOwner) {
		const ownerW = ctx.measureText('OWNER').width + 24;
		drawPill(
			ctx,
			badgeRightX - ownerW,
			44,
			'OWNER',
			'rgba(245,158,11,0.28)',
			'#fcd34d',
			'rgba(251,191,36,0.65)'
		);
	}

	// User name, title & bio
	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#f8fafc';
	ctx.font = `800 34px ${FONT_STACK}`;
	ctx.fillText(name, 198, 126);

	ctx.fillStyle = accent2;
	ctx.font = `600 16px ${FONT_STACK}`;
	ctx.fillText(title, 198, 166);

	ctx.fillStyle = '#94a3b8';
	ctx.font = `400 15px ${FONT_STACK}`;
	ctx.fillText(`“${about}”`, 198, 192);

	// XP progress glass panel
	drawGlassCard(ctx, 48, 224, w - 96, 66, 14);
	ctx.textAlign = 'left';
	ctx.fillStyle = '#e2e8f0';
	ctx.font = `700 13px ${FONT_STACK}`;
	ctx.fillText('EXPERIENCE PROGRESS', 68, 250);

	ctx.textAlign = 'right';
	ctx.fillStyle = '#cbd5e1';
	ctx.font = `600 13px ${FONT_STACK}`;
	ctx.fillText(`${currentXp.toLocaleString()} / ${maxXp.toLocaleString()} XP  •  ${pct}%`, w - 68, 250);
	drawProgressBar(ctx, 68, 262, w - 136, 14, currentXp / maxXp, accent, accent2);

	// 4 modern stat tiles
	const gap = 14;
	const tileW = (w - 96 - gap * 3) / 4;
	const tileY = 306;
	const tileH = 82;
	const stats = [
		{ label: 'Global Rank', value: rankText, color: accent },
		{ label: 'Cowoncy', value: cowoncyText, color: '#f59e0b' },
		{ label: 'Cookies', value: cookieText, color: '#fb7185' },
		{ label: 'Partner', value: partnerText, color: accent2 },
	];

	stats.forEach((st, i) => {
		const tx = 48 + i * (tileW + gap);
		drawGlassCard(ctx, tx, tileY, tileW, tileH, 14, st.color + '44');

		// Left vertical color bar
		ctx.fillStyle = st.color;
		roundRect(ctx, tx + 14, tileY + 18, 4, 46, 2);
		ctx.fill();

		ctx.textAlign = 'left';
		ctx.fillStyle = '#94a3b8';
		ctx.font = `600 11px ${FONT_STACK}`;
		ctx.fillText(st.label.toUpperCase(), tx + 28, tileY + 34);

		ctx.fillStyle = '#f8fafc';
		ctx.font = `700 20px ${FONT_STACK}`;
		ctx.fillText(sanitizeText(st.value, '0', 14), tx + 28, tileY + 62);
	});

	// Footer strip
	drawGlassCard(ctx, 48, 400, w - 96, 30, 10, 'rgba(255,255,255,0.08)');
	ctx.textAlign = 'left';
	ctx.textBaseline = 'middle';
	ctx.fillStyle = '#cbd5e1';
	ctx.font = `600 13px ${FONT_STACK}`;
	ctx.fillText(`TEAM: ${teamName}`, 64, 415);

	ctx.textAlign = 'right';
	ctx.fillStyle = '#818cf8';
	ctx.font = `700 13px ${FONT_STACK}`;
	ctx.fillText('UmU Bot', w - 64, 415);

	return canvas.toBuffer('image/png');
}

function generateLevelCard(info = {}) {
	const w = 800;
	const h = 240;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	const accent = safeHex(info.theme?.accent, '#38bdf8');
	const accent2 = safeHex(info.theme?.accent2, '#818cf8');
	drawBackdrop(ctx, w, h, accent, accent2);

	const name = sanitizeText(info.user?.name || info.name, 'UmU Player', 28);
	const title = sanitizeText(info.user?.title || info.title, 'Rank Card', 36);
	const levelNum = Number(info.level?.lvl ?? info.level ?? 1);
	const currentXp = Number(info.level?.currentxp ?? info.currentxp ?? 450);
	const maxXp = Math.max(1, Number(info.level?.maxxp ?? info.maxxp ?? 1000));
	const rankText = sanitizeText(info.rank ?? '#12', '#12', 16);

	// Avatar circle
	ctx.fillStyle = accent;
	ctx.beginPath();
	ctx.arc(90, 120, 56, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#0f172a';
	ctx.beginPath();
	ctx.arc(90, 120, 50, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#f8fafc';
	ctx.font = `700 42px ${FONT_STACK}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText(name.charAt(0).toUpperCase(), 90, 122);

	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#f8fafc';
	ctx.font = `700 32px ${FONT_STACK}`;
	ctx.fillText(name, 170, 88);

	ctx.fillStyle = '#94a3b8';
	ctx.font = `500 17px ${FONT_STACK}`;
	ctx.fillText(title, 170, 118);

	ctx.textAlign = 'right';
	ctx.fillStyle = accent;
	ctx.font = `700 26px ${FONT_STACK}`;
	ctx.fillText(`RANK ${rankText}`, w - 42, 82);
	ctx.fillStyle = '#f8fafc';
	ctx.font = `600 20px ${FONT_STACK}`;
	ctx.fillText(`LVL ${levelNum}`, w - 42, 114);

	ctx.textAlign = 'left';
	ctx.fillStyle = '#cbd5e1';
	ctx.font = `600 15px ${FONT_STACK}`;
	ctx.fillText('EXPERIENCE', 170, 160);
	ctx.textAlign = 'right';
	ctx.fillText(`${currentXp.toLocaleString()} / ${maxXp.toLocaleString()} XP`, w - 42, 160);
	drawProgressBar(ctx, 170, 172, w - 212, 22, currentXp / maxXp, accent, accent2);

	return canvas.toBuffer('image/png');
}

function generateLevelUpCard(info = {}) {
	const w = 640;
	const h = 220;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	drawBackdrop(ctx, w, h, '#f59e0b', '#ec4899');

	const name = sanitizeText(info.user?.name || info.name, 'UmU Player', 26);
	const levelNum = Number(info.level ?? 2);
	const rewards = Array.isArray(info.rewards) && info.rewards.length > 0
		? info.rewards.slice(0, 3)
		: [
				{ img: 'cowoncy.png', text: `+${(levelNum * 5000).toLocaleString()}` },
				{ img: 'lootbox.png', text: `+${levelNum}` },
				{ img: 'crate.png', text: `+${levelNum}` },
			];

	ctx.textAlign = 'center';
	ctx.fillStyle = '#fbbf24';
	ctx.font = `700 18px ${FONT_STACK}`;
	ctx.fillText('LEVEL UP!', w / 2, 46);

	ctx.fillStyle = '#f8fafc';
	ctx.font = `700 34px ${FONT_STACK}`;
	ctx.fillText(`${name} → Level ${levelNum}`, w / 2, 92);

	const labels = ['Cowoncy', 'Lootbox', 'Weapon Crate'];
	const cardW = 172;
	const startX = (w - (cardW * 3 + 24 * 2)) / 2;
	rewards.forEach((r, idx) => {
		const x = startX + idx * (cardW + 24);
		ctx.fillStyle = 'rgba(255,255,255,0.08)';
		roundRect(ctx, x, 124, cardW, 66, 12);
		ctx.fill();
		ctx.fillStyle = '#f8fafc';
		ctx.font = `700 22px ${FONT_STACK}`;
		ctx.fillText(sanitizeText(r.text, '+0', 14), x + cardW / 2, 155);
		ctx.fillStyle = '#cbd5e1';
		ctx.font = `500 13px ${FONT_STACK}`;
		const rawName = String(r.img || labels[idx] || 'Reward').replace('.png', '');
		ctx.fillText(rawName.charAt(0).toUpperCase() + rawName.slice(1), x + cardW / 2, 178);
	});

	return canvas.toBuffer('image/png');
}

function generateColorCard(color = {}) {
	const w = 280;
	const h = 280;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	const hex = safeHex(color.hex, '#6366f1');
	ctx.fillStyle = hex;
	roundRect(ctx, 0, 0, w, h, 24);
	ctx.fill();

	// Bottom info bar
	ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
	roundRect(ctx, 16, h - 78, w - 32, 62, 14);
	ctx.fill();

	ctx.fillStyle = '#f8fafc';
	ctx.font = `700 24px ${FONT_STACK}`;
	ctx.textAlign = 'center';
	ctx.fillText(hex.toUpperCase(), w / 2, h - 46);

	const rgbLabel = sanitizeText(color.rgb, '', 24);
	if (rgbLabel) {
		ctx.fillStyle = '#cbd5e1';
		ctx.font = `500 13px ${FONT_STACK}`;
		ctx.fillText(`RGB(${rgbLabel})`, w / 2, h - 26);
	}

	return canvas.toBuffer('image/png');
}

function generateBattleCard(teams = {}) {
	const w = 800;
	const h = 360;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	drawBackdrop(ctx, w, h, '#22c55e', '#ef4444');

	const playerName = sanitizeText(teams.player?.teamName || teams.player?.name, 'Player Team', 22);
	const enemyName = sanitizeText(teams.enemy?.teamName || teams.enemy?.name, 'Enemy Team', 22);
	const playerAnimals = Array.isArray(teams.player?.animals)
		? teams.player.animals.slice(0, 3)
		: [
				{ name: 'Fox', lvl: 12, hp: 100, maxHp: 100 },
				{ name: 'Wolf', lvl: 10, hp: 85, maxHp: 100 },
				{ name: 'Bear', lvl: 11, hp: 92, maxHp: 100 },
			];
	const enemyAnimals = Array.isArray(teams.enemy?.animals)
		? teams.enemy.animals.slice(0, 3)
		: [
				{ name: 'Dragon', lvl: 13, hp: 80, maxHp: 100 },
				{ name: 'Phoenix', lvl: 10, hp: 70, maxHp: 100 },
				{ name: 'Slime', lvl: 9, hp: 95, maxHp: 100 },
			];

	ctx.textAlign = 'center';
	ctx.fillStyle = '#f8fafc';
	ctx.font = `700 22px ${FONT_STACK}`;
	ctx.fillText(playerName, 195, 48);
	ctx.fillText(enemyName, w - 195, 48);

	ctx.fillStyle = '#fbbf24';
	ctx.font = `800 32px ${FONT_STACK}`;
	ctx.fillText('VS', w / 2, 196);

	const drawUnit = (unit, x, y, color) => {
		ctx.fillStyle = 'rgba(255,255,255,0.07)';
		roundRect(ctx, x, y, 290, 74, 12);
		ctx.fill();
		ctx.strokeStyle = color + '88';
		ctx.lineWidth = 1.5;
		ctx.stroke();

		ctx.textAlign = 'left';
		ctx.fillStyle = '#f8fafc';
		ctx.font = `700 18px ${FONT_STACK}`;
		const unitName = sanitizeText(unit.name || unit.animal || 'Unit', 'Unit', 18);
		ctx.fillText(unitName, x + 16, y + 30);

		ctx.textAlign = 'right';
		ctx.fillStyle = '#cbd5e1';
		ctx.font = `600 14px ${FONT_STACK}`;
		ctx.fillText(`LVL ${Number(unit.lvl ?? unit.level ?? 1)}`, x + 274, y + 30);

		const hp = Number(unit.hp ?? unit.stats?.hp?.[0] ?? 100);
		const maxHp = Math.max(1, Number(unit.maxHp ?? unit.stats?.hp?.[1] ?? 100));
		drawProgressBar(ctx, x + 16, y + 46, 258, 12, hp / maxHp, color, '#f8fafc');
	};

	playerAnimals.forEach((u, i) => drawUnit(u, 48, 76 + i * 88, '#22c55e'));
	enemyAnimals.forEach((u, i) => drawUnit(u, w - 338, 76 + i * 88, '#ef4444'));

	return canvas.toBuffer('image/png');
}

function generateCardByType(type, payload = {}) {
	switch (type) {
		case 'profile':
			return generateProfileCard(payload);
		case 'level':
			return generateLevelCard(payload);
		case 'levelup':
			return generateLevelUpCard(payload);
		case 'color':
			return generateColorCard(payload);
		case 'battle':
			return generateBattleCard(payload);
		default:
			throw new Error(`Unsupported canvas type: ${type}`);
	}
}

async function saveImage(category, buffer, ext = 'png') {
	const safeCat = String(category || 'generated')
		.toLowerCase()
		.replace(/[^a-z0-9_-]/g, '');
	const safeExt = ext === 'jpg' || ext === 'jpeg' || ext === 'gif' ? ext : 'png';
	const id = crypto.randomBytes(8).toString('hex');
	const key = `umu/${safeCat}/${id}.${safeExt}`;
	const contentType =
		safeExt === 'jpg' || safeExt === 'jpeg'
			? 'image/jpeg'
			: safeExt === 'gif'
				? 'image/gif'
				: 'image/png';
	return await r2Storage.uploadBuffer(key, buffer, contentType);
}

async function mergeImages(sources = [], options = {}) {
	const format = options.format || 'image/png';
	const quality = options.quality ?? 0.92;
	const images = await Promise.all(
		sources.map(async (source) => {
			const obj =
				source && typeof source === 'object' && !Buffer.isBuffer(source)
					? source
					: { src: source };
			const img = await loadImage(obj.src);
			return { ...obj, img };
		})
	);
	const width =
		options.width || Math.max(1, ...images.map((item) => item.img.width || 0));
	const height =
		options.height || Math.max(1, ...images.map((item) => item.img.height || 0));
	const canvas = options.Canvas || createCanvas(width, height);
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	for (const item of images) {
		ctx.globalAlpha = item.opacity ? item.opacity : 1;
		ctx.drawImage(item.img, item.x || 0, item.y || 0);
	}
	return canvas.toDataURL(format, quality);
}

function generateHelpBanner(info = {}) {
	const w = 920;
	const h = 360;
	const canvas = createCanvas(w, h);
	const ctx = canvas.getContext('2d');

	const accent = safeHex(info.accent, '#6366f1');
	const accent2 = safeHex(info.accent2, '#22d3ee');
	const prefix = sanitizeText(info.prefix, 'umu', 12);

	// Obsidian backdrop
	const bgGrad = ctx.createLinearGradient(0, 0, w, h);
	bgGrad.addColorStop(0, '#070b18');
	bgGrad.addColorStop(0.55, '#0f172f');
	bgGrad.addColorStop(1, '#091020');
	ctx.fillStyle = bgGrad;
	ctx.fillRect(0, 0, w, h);

	drawSubtleDotGrid(ctx, w, h);

	// Ambient corner glows
	const orb1 = ctx.createRadialGradient(110, 60, 12, 110, 60, 320);
	orb1.addColorStop(0, accent + '66');
	orb1.addColorStop(1, accent + '00');
	ctx.fillStyle = orb1;
	ctx.fillRect(0, 0, w, h);

	const orb2 = ctx.createRadialGradient(w - 90, h - 50, 12, w - 90, h - 50, 320);
	orb2.addColorStop(0, accent2 + '4d');
	orb2.addColorStop(1, accent2 + '00');
	ctx.fillStyle = orb2;
	ctx.fillRect(0, 0, w, h);

	// Outer frame
	ctx.strokeStyle = 'rgba(255,255,255,0.16)';
	ctx.lineWidth = 1.5;
	roundRect(ctx, 16, 16, w - 32, h - 32, 20);
	ctx.stroke();

	// Header logo badge
	const logoGrad = ctx.createLinearGradient(44, 42, 108, 106);
	logoGrad.addColorStop(0, accent);
	logoGrad.addColorStop(1, accent2);
	ctx.fillStyle = logoGrad;
	roundRect(ctx, 44, 42, 64, 64, 16);
	ctx.fill();

	ctx.fillStyle = '#070b18';
	ctx.font = `800 24px ${FONT_STACK}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText('UmU', 76, 74);

	// Title & subtitle
	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#f8fafc';
	ctx.font = `800 32px ${FONT_STACK}`;
	ctx.fillText('UmU Bot Command Center', 128, 72);

	ctx.fillStyle = '#94a3b8';
	ctx.font = `500 15px ${FONT_STACK}`;
	ctx.fillText(
		`Type  ${prefix} help <command>  for examples, aliases & details`,
		128,
		98
	);

	// Prefix pill on top-right
	const pText = `PREFIX: ${prefix}`;
	ctx.font = `700 13px ${FONT_STACK}`;
	const pw = ctx.measureText(pText).width + 26;
	drawPill(
		ctx,
		w - 44 - pw,
		56,
		pText,
		'rgba(99,102,241,0.22)',
		'#c7d2fe',
		'rgba(129,140,248,0.65)'
	);

	// 3x2 category glass grid
	const cards = [
		{ title: 'ECONOMY', color: '#f59e0b', cmds: 'cash  •  daily  •  give  •  shop  •  quest' },
		{ title: 'GAMBLING', color: '#ec4899', cmds: 'miner  •  box  •  slots  •  coinflip  •  bj' },
		{ title: 'ANIMALS & BATTLE', color: '#22c55e', cmds: 'hunt  •  zoo  •  umudex  •  battle  •  team' },
		{ title: 'SOCIAL', color: '#38bdf8', cmds: 'profile  •  level  •  marry  •  cookie  •  umuify' },
		{ title: 'FUN & MEMES', color: '#a78bfa', cmds: '8b  •  define  •  drake  •  slapcar  •  headpat' },
		{ title: 'UTILITY', color: '#94a3b8', cmds: 'ping  •  stats  •  prefix  •  rules  •  invite' },
	];

	const cols = 3;
	const padX = 44;
	const startY = 132;
	const gapX = 16;
	const gapY = 16;
	const cardW = (w - padX * 2 - gapX * (cols - 1)) / cols;
	const cardH = 82;

	cards.forEach((c, idx) => {
		const col = idx % cols;
		const row = Math.floor(idx / cols);
		const cx = padX + col * (cardW + gapX);
		const cy = startY + row * (cardH + gapY);

		drawGlassCard(ctx, cx, cy, cardW, cardH, 14, c.color + '44');

		// Left accent stripe
		ctx.fillStyle = c.color;
		roundRect(ctx, cx + 14, cy + 16, 4, cardH - 32, 2);
		ctx.fill();

		ctx.textAlign = 'left';
		ctx.fillStyle = c.color;
		ctx.font = `700 12px ${FONT_STACK}`;
		ctx.fillText(c.title, cx + 28, cy + 32);

		ctx.fillStyle = '#e2e8f0';
		ctx.font = `500 12.5px ${FONT_STACK}`;
		ctx.fillText(c.cmds, cx + 28, cy + 56);
	});

	// Bottom footer bar
	ctx.fillStyle = 'rgba(255,255,255,0.04)';
	roundRect(ctx, 44, h - 46, w - 88, 22, 8);
	ctx.fill();

	ctx.fillStyle = '#94a3b8';
	ctx.font = `600 11.5px ${FONT_STACK}`;
	ctx.textAlign = 'left';
	ctx.textBaseline = 'middle';
	const totalCommands = sanitizeText(info.totalCommands, '450+', 12);
	ctx.fillText(`${totalCommands} COMMANDS  •  CASE-INSENSITIVE PREFIX (${prefix.toUpperCase()})`, 58, h - 35);

	ctx.textAlign = 'right';
	ctx.fillStyle = accent2;
	ctx.fillText('UmU Bot', w - 58, h - 35);

	return canvas.toBuffer('image/png');
}

function getStatus() {
	return {
		engine: '@napi-rs/canvas',
		available: true,
		supportedCards: ['profile', 'level', 'levelup', 'color', 'battle'],
		memegenEnabled: true,
	};
}

module.exports = {
	Canvas,
	createCanvas,
	Image,
	loadImage,
	mergeImages,
	generateProfileCard,
	generateLevelCard,
	generateLevelUpCard,
	generateColorCard,
	generateBattleCard,
	generateHelpBanner,
	generateCardByType,
	saveImage,
	getStatus,
};
