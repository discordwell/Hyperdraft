// ask.mjs <game> <line>…   what the search answers, first things first
import { readFileSync } from 'node:fs';
const [,, game, ...lines] = process.argv, Y = '~/wt/wiki-frame/frontend/src/wiki/kit/wiki/src/';
const { readEntries } = await import(Y + 'entries.ts'), { indexOf, find, shownOf } = await import(Y + 'find.ts');
const e = readEntries(JSON.parse(readFileSync(`/tmp/entries-${game}.json`, 'utf8'))), index = indexOf(e);
for (const line of lines) {
  const f = find(index, line); if (!f) { console.log(line, '-> nothing'); continue; }
  const s = shownOf(f), asks = s.asks.map((a) => `? ${a.ask.q}`), rest = s.groups.flatMap((g) => g.hits.map((h) => `${h.doc.section}: ${h.doc.entry.it.name}`));
  console.log(`${game} | ${line} | ${(s.asksFirst ? [...asks, ...rest] : [...rest, ...asks]).slice(0, 5).join(' ; ')}`);
}
