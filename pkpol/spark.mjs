// Frame by frame through one blow: node blow.mjs <port> [least damage]
const T = process.env.HOME + '/tools/', { open } = await import(T + 'browse.mjs');
const [port, least = '120'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const RANK = { attack: 9, energy: 1, evolve: 0, bench: 0.5, pick: 0, part: 0, promote: 0, ability: 3, play: 4, stadium: 4, retreat: 50, end: 10, stop: 8 };
let f = null;
for (let seed = 3; seed < 30 && !f; seed++) {
  const { id } = await api('/api/table', { game: 'pokemon', level: 'regular', seed });
  for (let i = 0; i < 900; i++) {
    const s = await api(`/api/table/${id}?since=999999`); if (s.over) break; if (s.turn !== 'you') { await wait(40); continue; }
    const b = (await api(`/api/table/${id}?since=${s.last - 1}`)).steps.at(-1).board, can = s.moves.filter((m) => !m.why_not);
    const hit = can.find((m) => m.kind === 'attack' && (b.cards[b.you.active]?.attacks?.[Number(m.id.split('|')[1])]?.now ?? b.cards[b.you.active]?.attacks?.[Number(m.id.split('|')[1])]?.damage ?? 0) >= Number(least));
    if (hit) { f = { id, move: hit, foe: b.foe.active }; break; }
    const near = (x) => (x.kind === 'energy' && !x.targets.includes(b.you.active) ? 0.5 : 0);
    const m = can.sort((x, y) => (RANK[x.kind] ?? 5) + near(x) - (RANK[y.kind] ?? 5) - near(y))[0];
    await api(`/api/table/${id}/move`, { move: m.id, at: s.last });
  }
}
if (!f) { console.log('none'); process.exit(1); }
const { page, close } = await open({ size: 'desk', delay: 30 });
await page.goto(`${base}/draft/pokemon`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])));
await page.goto(`${base}/play/${f.id}`); await page.waitForSelector('.pk-strike'); await wait(4000);
await page.evaluate((foe) => {
  const log = (window.log = []); let zero = null;
  const each = (t) => {
    const mon = document.querySelector(`.t-play [data-thing="${foe}"]`), star = document.querySelector('.pk-star'), c = mon && getComputedStyle(mon);
    if (star && zero === null) { zero = t; window.burst = star.parentElement.outerHTML; }
    const inside = mon && [...mon.querySelectorAll('*')].filter((e) => /brightness/.test(getComputedStyle(e).filter)).map((e) => e.className + getComputedStyle(e).filter).join();
    if (zero !== null && t - zero < 1200) log.push([Math.round(t - zero), c?.filter, c?.transform.slice(0, 60), star?.getAnimations()[0]?.currentTime | 0, inside, mon?.querySelector('.pk-white') && getComputedStyle(mon.querySelector('.pk-white')).opacity].join(' | '));
    requestAnimationFrame(each); }; requestAnimationFrame(each);
}, f.foe);
const r = await page.locator(`.pk-strike[aria-label="${f.move.label}"]`).first().boundingBox(), t = await page.locator(`.t-play [data-thing="${f.foe}"]`).first().boundingBox();
const a = { x: r.x + r.width / 2, y: r.y + r.height / 2 }, b = { x: t.x + t.width / 2, y: t.y + t.height / 2 };
await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(16); } await page.mouse.up();
await wait(5000);
const out = await page.evaluate(async () => {
  const fx = document.querySelector('.pk-fx'), took = { stroke: [], shadows: [] };
  const old = document.createElement('style'); old.textContent = '.pk-burst i { filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff); } .pk-burst i .pk-glyph { stroke: none !important; }';
  const frame = () => new Promise(requestAnimationFrame);
  for (let i = 0; i < 24; i++) {
    const way = i % 2 ? 'shadows' : 'stroke';
    if (way === 'shadows') document.head.append(old); else old.remove();
    await new Promise((r) => setTimeout(r, 250)); await frame(); await frame();
    const from = performance.now(); fx.insertAdjacentHTML('beforeend', window.burst); const b = fx.lastElementChild;
    let n = 0; while (performance.now() - from < 600) { await frame(); n++; } took[way].push(n); b.remove();
  }
  return took;
});
const mid = (l) => l.slice().sort((x, y) => x - y)[l.length >> 1];
console.log('pictures in 600 ms: stroke', mid(out.stroke), out.stroke.join(), 'shadows', mid(out.shadows), out.shadows.join()); await close();
