// a board nobody has reached yet: node crowd.mjs <size> <out> <night|day> <per side per lane> [wait]
import { open } from '~/tools/browse.mjs';
const [,, size, name, time = 'day', per = '4', wait = '5000', deck = 'raider', foe = 'builder'] = process.argv;
const { page, shot, problems, close } = await open({ size, delay: 0 });
let real = null; // the server's own mobs stay
const NAMES = ['Zombie', 'Creeper', 'Skeleton Archer', 'Ravager', 'Spider', 'Phantom', 'Enderman', 'Wither', 'Blaze', 'Iron Golem', 'Snow Golem', 'Village Guard', "Steve's Helper", 'Wolf Pack', 'Panda Forager', 'Elder Guardian', 'Warden', 'Shulker Sentry', 'Pillager Patrol', 'Vorinclex, Voice of Hunger', 'Sheoldred, the Whispering One', 'Atraxa, Grand Unifier', 'Ender Dragon', 'Herobrine'];
const FLY = new Set(['Phantom', 'Wither', 'Ender Dragon', 'Atraxa, Grand Unifier']);
const patch = (b) => {
  let k = 0;
  const add = (id, o) => { b.cards[id] = { keywords: [], says: '', text: '', max_health: o.health, ...o }; return id; };
  b.lanes.forEach((l, n) => { for (const w of ['you', 'foe']) { const own = l[w].mobs; l[w].mobs = own.concat(Array.from({ length: Math.max(0, Math.min(4, +per) - own.length) }, (_, i) => { const nm = NAMES[k++ % NAMES.length]; return add(`x${w}${n}${i}`, { name: nm, kind: k % 3 ? 'monster' : 'folk', side: w, attack: 1 + (k % 6), health: 2 + (k % 5), max_health: 2 + (k % 5) + (k % 4 ? 0 : 2), lane: l.name, tired: k % 4 === 1, keywords: FLY.has(nm) ? ['Flies'] : [] }); })); } l.torch = time === 'night' && n !== 1; l.lit = time === 'day' || l.torch; });
  const things = { you: ['Wall', 'Torch', 'Chest', 'Furnace', null, 'Farm Plot', null, null, 'Iron Door'], foe: ['Wall', 'Wall', 'Village Watchtower', null, 'Beacon', 'Crafting Table', 'Enchanting Table', null, 'Monster Spawner'] };
  for (const w of ['you', 'foe']) b[w].base.forEach((s, q) => { const nm = things[w][q]; if (nm && !s.piece) s.piece = add(`b${w}${q}`, { name: nm, kind: 'building', side: w, health: 2 + (q % 4), max_health: 5 }); s.lit = time === 'day' || [0, 1, 3, 4].includes(q); });
  if (time === 'night') { b.clock.now = 'night'; b.clock.turns_until_next = 3; }
  b.foe.materials = { wood: 3, stone: 12, iron: 2, redstone: 4, diamond: 1 }; b.foe.oil = 0; b.you.oil = 3;
  return b;
};
await page.route('**/api/table/**', async (route) => { if (route.request().method() !== 'GET' && !route.request().url().endsWith('/preview')) return route.continue(); const r = await route.fetch(); const j = await r.json().catch(() => null); if (j?.board) patch(j.board); if (j?.steps) for (const s of j.steps) if (s.board) patch(s.board); await route.fulfill({ response: r, json: j ?? {} }); });
await page.goto('http://127.0.0.1:8312/draft/minecraft'); await page.waitForTimeout(300);
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 7, deck, foe_deck: foe });
await page.goto('http://127.0.0.1:8312/play/' + id);
await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('never ready'));
await page.waitForTimeout(+wait); await shot(name); console.log((await problems()).join('\n')); await close();
