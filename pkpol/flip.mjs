// The last blow of a match, filmed: node end.mjs <port> <desk|phone> <won|lost> [seed]
import { createRequire } from 'module';
const T = process.env.HOME + '/tools/';
const { open } = await import(T + 'browse.mjs'), { film, listenIn } = await import(T + 'film.mjs');
const [port, size = 'desk', how = 'won', first = '3'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const mcp = async (name, args) => { const r = await (await fetch(base + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) })).json(); return r.result?.content?.[0]?.text ?? JSON.stringify(r); };
const guest = async (code) => { const t = await mcp('look', { code }), at = t.lastIndexOf('YOUR MOVE'); if (at < 0) return wait(60); const ids = t.slice(at).split('\n').slice(1).map((l) => /^(\S+)  /.exec(l)?.[1]).filter(Boolean); const m = ids.find((i) => i.startsWith('bench')) ?? ids.find((i) => /^end/.test(i)) ?? ids.find((i) => /^(pick|part|promote|done|stop|keep)/.test(i)) ?? ids[0]; void mcp('play', { code, moves: [m] }).catch(() => {}); await wait(250); };
const RANK = { attack: 9, energy: 1, evolve: 0, bench: 0.5, pick: 0, part: 0, promote: 0, ability: 3, play: 4, stadium: 4, retreat: 50, end: 10, stop: 8 };
const decks = (await api('/api/table/games')); const all = (decks.games ?? decks).find((g) => g.id === 'pokemon').decks.map((d) => d.id ?? d);
const MINE = ['Miraidon', ...all.filter((d) => /Charizard|Raging|Hands/.test(d))], FOES = all.filter((d) => d !== 'Miraidon' && !MINE.includes(d));
console.log(all.join());
let found = null;
if (process.env.MATCH) { const id = process.env.MATCH, s = await api(`/api/table/${id}?since=0`), b = s.steps[s.steps.length - 1].board; found = { id, seed: 21, foe: b.foe.active, move: s.moves.find((m) => m.kind === 'attack' && !m.why_not) }; }
if (how === 'coin') for (let seed = Number(first); seed < Number(first) + 80 && !found; seed++) {
  const you = ['Festival', 'Gardevoir', 'Miraidon'][seed % 3], foe = ['Gardevoir', 'Festival'][seed % 2], open1 = async () => (await api('/api/table', { game: 'pokemon', level: 'regular', seed, you, foe })).id;
  const id = await open1(), did = [];
  for (let i = 0; i < 1500 && !found; i++) {
    const s = await api(`/api/table/${id}?since=999999`); if (s.over) break; if (s.turn !== 'you') { await wait(25); continue; }
    const page = await api(`/api/table/${id}?since=${(did.length ? did[did.length - 1].at : 0) + 1}`), flips = page.steps.flatMap((t) => t.beats ?? []).filter((x) => x.kind === 'flip'), lastDid = did[did.length - 1];
    if (flips.length && (lastDid?.kind === 'end' || lastDid?.kind === 'attack')) { const again = await open1(); for (const d of did.slice(0, -1)) { for (;;) { const t = await api(`/api/table/${again}?since=999999`); if (t.over || (t.turn === 'you' && t.last >= d.at)) break; await wait(25); } await api(`/api/table/${again}/move`, { move: d.move, at: d.at }); } for (;;) { const t = await api(`/api/table/${again}?since=999999`); if (t.turn === 'you') { if (t.last === lastDid.at && t.moves.some((m) => m.id === lastDid.move)) found = { id: again, move: lastDid, seed }; else console.log('seed', seed, 'went another way', t.last, lastDid.at); break; } await wait(25); } break; }
    const can = s.moves.filter((m) => !m.why_not), m = can.slice().sort((x, y) => (RANK[x.kind] ?? 5) - (RANK[y.kind] ?? 5))[0];
    did.push({ move: m.id, kind: m.kind, label: m.label, targets: m.targets, at: s.last }); await api(`/api/table/${id}/move`, { move: m.id, at: s.last });
  }
}
if (how === 'coin' && !found) { console.log('no coin'); process.exit(1); }
if (!found)
for (let seed = Number(first); seed < Number(first) + 60 && !found; seed++) {
  const { id, guest: seat } = await api('/api/table', { game: 'pokemon', level: 'regular', seed, ...(process.env.BLOW ? { guest: 'foe' } : {}), ...(how === 'won' ? { you: MINE[seed % MINE.length], foe: FOES[(seed >> 1) % FOES.length] } : {}) });
  if (seat) await mcp('sit', { code: seat.code, name: 'Kim' });
  for (let i = 0; i < 2500; i++) {
    const s = await api(`/api/table/${id}?since=999999`);
    if (s.over) { console.log('seed', seed, 'over', s.over.won, s.over.cause, s.over.turns); break; }
    if (s.turn !== 'you') { if (seat) await guest(seat.code); else await wait(40); continue; }
    const page = await api(`/api/table/${id}?since=${s.last - 1}`), b = page.steps[page.steps.length - 1].board, can = s.moves.filter((m) => !m.why_not);
    const hit = can.find((m) => m.kind === 'attack' && b.cards[b.you.active]?.attacks?.[Number(m.id.split('|')[1])]?.knocks_out);
    if (how === 'won' && hit && ((b.cards[b.foe.active]?.prizes ?? 1) >= b.you.prizes_left || (!process.env.PRIZE && !b.foe.bench.length && b.turn > 2))) { found = { id, move: hit, seed, foe: b.foe.active }; break; }
    const zero = can.find((m) => m.kind === 'attack' && b.cards[b.you.active]?.attacks?.[Number(m.id.split('|')[1])]?.now === 0 && / 0 damage/.test(m.label));
    if (how === 'ko' && hit && b.you.prizes_left > 2) { found = { id, move: hit, seed, foe: b.foe.active }; break; }
    if (how === 'blocked' && zero) { found = { id, move: zero, seed, foe: b.foe.active }; break; }
    if (how === 'won' && !process.env.PRIZE && !process.env.BLOW && b.foe.deck === 0 && b.turn > 6 && can.some((m) => m.kind === 'end')) { found = { id, move: can.find((m) => m.kind === 'end'), seed, foe: b.foe.active }; break; }
    if (how === 'lost' && b.foe.prizes_left <= 1 && b.turn > 6 && can.some((m) => m.kind === 'end')) { found = { id, move: can.find((m) => m.kind === 'end'), seed }; break; }
    const done = how === 'lost' ? can.filter((m) => m.kind !== 'attack') : can;
    const near = (x) => (x.kind === 'energy' && !x.targets.includes(b.you.active) ? 0.5 : 0);
    const m = (done.length ? done : can).slice().sort((x, y) => (RANK[x.kind] ?? 5) + near(x) - (RANK[y.kind] ?? 5) - near(y) || (x.kind === 'attack' ? Number(y.id.split('|')[1]) - Number(x.id.split('|')[1]) : 0))[0];
    await api(`/api/table/${id}/move`, { move: m.id, at: s.last });
  }
}
if (!found) { console.log('no such match found'); process.exit(1); }
const SINCE = (await api(`/api/table/${found.id}?since=999999`)).last;
console.log('match', found.id, 'seed', found.seed, found.move.label);
const { page, problems, close } = await open({ size, delay: 30 });
if (process.env.CALM) await page.emulateMedia({ reducedMotion: 'reduce' });
await page.route(/\/api\/table\/[0-9a-f]+/, async (route) => { const r = await route.fetch(); let j; try { j = await r.json(); } catch { return route.fulfill({ response: r }); }
  for (const st of j.steps ?? []) { const i = (st.beats ?? []).findIndex((b) => b.kind === 'strike'); if (i >= 0 && st.n > SINCE) { st.beats.splice(i, 0, { kind: 'flip', heads: process.env.HEADS !== '0' }); console.log('laid a flip in', st.n, JSON.stringify(st.beats).slice(0, 300)); } }
  return route.fulfill({ response: r, json: j }); });
await listenIn(page); await page.goto(`${base}/draft/pokemon`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])));
await page.goto(`${base}/play/${found.id}`); await page.waitForSelector('.t-play'); await wait(3500);
await page.mouse.click(size === 'phone' ? 195 : 860, 20); await wait(2500);
const reel = await film(page, `./shots/film-end-${size}-${how}`);
reel.mark(found.move.label);
const now = async () => api(`/api/table/${found.id}?since=999999`);
if (found.move.kind === 'attack') {
  const row = page.locator(`.pk-strike[aria-label="${found.move.label}"]`).first(), r = await row.boundingBox(), t = await page.locator(`.t-play [data-thing="${found.move.targets[0] ?? found.foe}"]`).first().boundingBox();
  const from = { x: r.x + r.width / 2, y: r.y + r.height / 2 }, to = { x: t.x + t.width / 2, y: t.y + t.height / 2 };
  if (size === 'phone') { const cdp = await page.context().newCDPSession(page), f = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
    await f('touchStart', from); for (let i = 1; i <= 12; i++) { await f('touchMove', { x: from.x + (to.x - from.x) * i / 12, y: from.y + (to.y - from.y) * i / 12 }); await wait(20); } await f('touchEnd');
  } else { await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12); await wait(20); } await page.mouse.up(); }
} else for (let i = 0; i < 4 && (await now()).turn === 'you'; i++) { await page.locator('.t-end').click(); await wait(900); }
console.log('after the move:', (await now()).turn, !!(await now()).over);
if (how === 'coin') { await wait(9000); console.log(JSON.stringify(await reel.end()), await problems()); await close(); process.exit(0); }
if (how === 'blocked' || how === 'ko') { await wait(how === 'ko' ? 5500 : 3500); console.log(JSON.stringify(await reel.end()), await problems()); await close(); process.exit(0); }
for (let i = 0; i < 160 && !(await page.locator('.t-over').count()); i++) await wait(250);
reel.mark('the page of the end is there'); await wait(3500);
console.log(JSON.stringify(await reel.end()), await problems()); await close();
