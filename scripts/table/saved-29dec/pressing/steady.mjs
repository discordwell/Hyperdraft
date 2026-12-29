// steady.mjs PORT SECONDS SEED...   Yu-Gi-Oh!: a trap is laid down through the server, then the page is opened, the turn is ended, and the big button is pressed every 0.4 s, as somebody does who is in a hurry.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM + '/')('playwright');
const [port, secs, ...seeds] = process.argv.slice(2), B = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (path, body) => (await fetch(`${B}/api/table${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json();
const b = await chromium.launch();
await Promise.all(seeds.map(async (seed) => {
  const { id } = await api('', { game: 'yugioh', deck: seed % 2 ? 'warrior' : 'goat', foe_deck: 'dragon', level: 'regular', seed: Number(seed) });
  let p = await api(`/${id}?since=0`), laid = [];
  for (let i = 0; i < 60 && !p.over; i++) {
    if (p.turn !== 'you' || !p.moves.length) { await wait(300); p = await api(`/${id}?since=0`); continue; }
    const cards = p.steps.at(-1)?.board?.cards ?? {}, sets = p.moves.filter((m) => m.why_not == null && /set/.test(m.kind) && cards[m.source]?.kind === 'trap');
    if (!sets.length) break;
    laid.push(cards[sets[0].source].name); await api(`/${id}/move`, { move: sets[0].id, at: p.last }); await wait(200); p = await api(`/${id}?since=0`);
  }
  if (!laid.length || p.turn !== 'you') return console.log(port, seed, 'no trap laid', p.turn, p.moves.slice(0, 5).map((m) => m.kind).join());
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), page = await c.newPage(), sent = [], words = [];
  await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'); localStorage.setItem('hyperdraft:table:lesson', '{"yugioh":null}'); });
  page.on('request', (r) => { if (/\/move$/.test(r.url())) sent.push(JSON.parse(r.postData()).move); });
  await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play .t-end'); await wait(5000);
  const till = Date.now() + secs * 1000;
  while (Date.now() < till) {
    const at = await page.evaluate(() => { const e = document.querySelector('.t-controls .t-end, .t-end'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, e.textContent]; });
    if (at) { if (words.at(-1) !== at[2]) words.push(at[2]); await page.mouse.click(at[0], at[1]); }
    await wait(400);
  }
  const after = await api(`/${id}?since=0`);
  console.log(port, seed, 'laid', laid.join('+'), '| the button said:', words.join(' > '), '| sent:', sent.join(' '), '| now', after.ask, after.moves.map((m) => m.kind).filter((k, i, l) => l.indexOf(k) === i).join());
  await c.close();
}));
await b.close();
