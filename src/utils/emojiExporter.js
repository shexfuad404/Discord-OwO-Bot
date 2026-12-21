/*
 * Scans src/ for all custom Discord emojis (<:name:id> and <a:name:id>)
 * and groups them by category with Discord CDN preview URLs.
 */

const fs = require('fs');
const path = require('path');

const EMOJI_REGEX = /<(a?):([A-Za-z0-9_]+):([0-9]+)>/g;

let cachedExport = null;

function categorize(files) {
	if (files.some((x) => x === 'src/data/config.json')) return 'core_config';
	if (files.some((x) => x === 'src/data/rings.json')) return 'rings';
	if (files.some((x) => x === 'src/data/gems.json')) return 'gems';
	if (files.some((x) => x === 'src/data/giveaway.json')) return 'giveaway';
	if (files.some((x) => x === 'src/data/pridebee.json')) return 'pridebee';
	const f = files[0] || '';
	if (f.includes('battle/weapons/')) return 'weapons';
	if (f.includes('battle/buffs/')) return 'buffs';
	if (f.includes('battle/passives/')) return 'passives';
	if (f.includes('battle/')) return 'battle_other';
	if (f.includes('blackjack')) return 'blackjack_cards';
	if (f.includes('patreon/alter')) return 'patreon_alter';
	if (f.includes('patreon/')) return 'patreon_other';
	if (f.includes('zoo/')) return 'zoo';
	if (f.includes('social/')) return 'social';
	if (f.includes('shop/')) return 'shop';
	if (f.includes('economy/')) return 'economy';
	if (f.includes('gamble/')) return 'gamble';
	if (f.includes('utils/')) return 'utils';
	return 'other';
}

function scanEmojis(rootDir = path.join(__dirname, '..')) {
	if (cachedExport) return cachedExport;

	const map = new Map();
	const projectRoot = path.resolve(rootDir, '..');

	const walk = (dir) => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const fullPath = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				walk(fullPath);
			} else if (/\.(js|json)$/.test(entry.name)) {
				let txt;
				try {
					txt = fs.readFileSync(fullPath, 'utf8');
				} catch {
					continue;
				}
				const relPath = path.relative(projectRoot, fullPath).replace(/\\/g, '/');
				EMOJI_REGEX.lastIndex = 0;
				let m;
				while ((m = EMOJI_REGEX.exec(txt)) !== null) {
					const raw = m[0];
					const animated = m[1] === 'a';
					const name = m[2];
					const id = m[3];
					if (!map.has(id)) {
						map.set(id, {
							id,
							name,
							animated,
							raw,
							url: `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}`,
							files: [relPath],
						});
					} else {
						const existing = map.get(id);
						if (!existing.files.includes(relPath)) {
							existing.files.push(relPath);
						}
					}
				}
			}
		}
	};

	walk(rootDir);

	const categories = {};
	const items = [];
	let animatedCount = 0;

	for (const item of map.values()) {
		const category = categorize(item.files);
		item.category = category;
		if (item.animated) animatedCount += 1;
		items.push(item);
		categories[category] = (categories[category] || 0) + 1;
	}

	items.sort((a, b) => {
		if (a.category !== b.category) return a.category.localeCompare(b.category);
		return a.name.localeCompare(b.name);
	});

	cachedExport = {
		total: items.length,
		animated: animatedCount,
		static: items.length - animatedCount,
		categories,
		items,
	};
	return cachedExport;
}

function buildTextExport() {
	const data = scanEmojis();
	const lines = [
		`# UmU Bot Custom Emojis (${data.total} total | ${data.static} static | ${data.animated} animated)`,
		'# Format: CATEGORY | NAME | CURRENT_RAW | CDN_URL | NEW_EMOJI=',
		'# Fill in NEW_EMOJI= after uploading to your Discord server and send this back.',
		'',
	];

	let currentCat = '';
	for (const item of data.items) {
		if (item.category !== currentCat) {
			currentCat = item.category;
			lines.push(`## [${currentCat}] (${data.categories[currentCat]})`);
		}
		lines.push(`${item.raw}  |  ${item.name}  |  ${item.url}  |  NEW=`);
	}
	return lines.join('\n') + '\n';
}

function clearCache() {
	cachedExport = null;
}

module.exports = {
	scanEmojis,
	buildTextExport,
	clearCache,
};
