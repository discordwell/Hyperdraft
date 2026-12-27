// What makes the first picture of a contact late: each part alone, turn about, on one page. node first.mjs <port>
const T = process.env.HOME + '/tools/', { open } = await import(T + 'browse.mjs');
const [port] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const src = (await import('fs')).readFileSync('/tmp/pk-blow.mjs', 'utf8');
const { page, close } = await open({ size: process.argv[3] ?? 'desk', delay: 30 });
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const RANK = { attack: 9, energy: 1, evolve: 0, bench: 0.5, pick: 0, part: 0, promote: 0, ability: 3, play: 4, stadium: 4, retreat: 50, end: 8.5, stop: 8 };
const { id } = await api('/api/table', { game: 'pokemon', level: 'regular', seed: 5 }); let b;
for (let i = 0; i < 900; i++) { const s = await api(`/api/table/${id}?since=999999`); if (s.over) break; if (s.turn !== 'you') { await wait(40); continue; }
  b = (await api(`/api/table/${id}?since=${s.last - 1}`)).steps.at(-1).board; if (b.turn >= 7) break;
  const m = s.moves.filter((m) => !m.why_not).sort((x, y) => (RANK[x.kind] ?? 5) - (RANK[y.kind] ?? 5))[0]; await api(`/api/table/${id}/move`, { move: m.id, at: s.last }); }
await page.goto(`${base}/draft/pokemon`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])));
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk-strike'); await wait(5000);
const out = await page.evaluate(async ({ foe, me }) => {
  const el = (id) => document.querySelector(`.t-play [data-thing="${id}"]`), field = document.querySelector('.pk-field'), fx = document.querySelector('.pk-fx');
  const frame = () => new Promise(requestAnimationFrame), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const J = [{ translate: '0 0' }, { translate: '9px 4px' }, { translate: '-5px -2px' }, { translate: '0 0' }], R = [{ transform: 'translate(3px)', filter: 'brightness(2.3)' }, { transform: 'translate(30px) rotate(5deg)', filter: 'none' }, { transform: 'none' }];
  const ways = {
    nothing: () => () => {},
    jolt: () => { const a = field.animate(J, { duration: 300 }); return () => a.cancel(); },
    jolt_ready: Object.assign(() => { const a = field.animate(J, { duration: 300 }); return () => { a.cancel(); field.style.willChange = ''; }; }, { before: () => { field.style.willChange = 'translate'; } }),
    both: () => { const a = field.animate(J, { duration: 300 }), r = el(foe).animate(R, { duration: 400 }); return () => { a.cancel(); r.cancel(); }; },
    both_ready: Object.assign(() => { const a = field.animate(J, { duration: 300 }), r = el(foe).animate(R, { duration: 400 }); return () => { a.cancel(); r.cancel(); field.style.willChange = ''; el(foe).style.willChange = ''; }; }, { before: () => { field.style.willChange = 'translate'; el(foe).style.willChange = 'transform, filter'; } }),
    fronts: () => { const all = [...document.querySelectorAll('.pk-field > *')].map((e) => e.animate(J, { duration: 300 })); return () => all.forEach((a) => a.cancel()); },
  };
  const took = Object.fromEntries(Object.keys(ways).map((k) => [k, { first: [], n: [] }]));
  for (let r = 0; r < 11; r++) for (const [k, go] of Object.entries(ways)) {
    go.before?.(); await nap(450); await frame(); await frame();
    const from = performance.now(), undo = go(); await frame(); await frame(); took[k].first.push(Math.round(performance.now() - from));
    let n = 2; while (performance.now() - from < 400) { await frame(); n++; } took[k].n.push(n); undo();
  }
  return took;
}, { foe: b.foe.active, me: b.you.active });
const mid = (l) => l.slice().sort((x, y) => x - y)[l.length >> 1];
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(8), 'to the second picture', mid(v.first), 'ms;', mid(v.n), 'pictures in 400 ms   ', v.first.join(' '));
await close();
