import { readFileSync } from 'node:fs';
const { readEntries, entryFaults } = await import('~/wt/wiki-frame/frontend/src/wiki/kit/wiki/src/entries.ts');
for (const g of 'cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh'.split(' ')) { const f = entryFaults(readEntries(JSON.parse(readFileSync(`/tmp/entries-${g}.json`, 'utf8')))); console.log(g, f.length, f.slice(0, 4)); }
