// node still.mjs <port> <desk|phone> <seed> <moves> [you] [foe]: plays so many moves by the server and takes pictures of the board, and of what is pointed at
const T = process.env.HOME + '/tools/'; const { open } = await import(T + 'browse.mjs');
const [port, size, seed, moves, you, foe] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const RANK = { attack: 9, energy: 1, evolve: 0, bench: 0.5, pick: 0, part: 0, promote: 0, ability: 8, play: 4, stadium: 4, retreat: 50, end: 10, stop: 8 };
const { id } = await api('/api/table', { game: 'pokemon', level: 'regular', seed: Number(seed), ...(you ? { deck: you } : {}), ...(foe ? { foe_deck: foe } : {}) });
for (let n = 0; n < Number(moves);) { const s = await api(`/api/table/${id}?since=999999`); if (s.over) break; if (s.turn !== 'you') { await wait(40); continue; }
  const can = s.moves.filter((m) => !m.why_not); const m = can.sort((x, y) => (RANK[x.kind] ?? 5) - (RANK[y.kind] ?? 5))[0]; await api(`/api/table/${id}/move`, { move: m.id, at: s.last }); n++; }
for (;;) { const s = await api(`/api/table/${id}?since=999999`); if (s.turn === 'you' || s.over) break; await wait(60); }
const { page, close } = await open({ size, delay: 0 }); await page.goto(`${base}/draft/pokemon`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["pokemon"]'));
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4500);
const out = `/tmp/pkstill/${size}-${seed}-${moves}`; await page.screenshot({ path: `${out}.png` });
let k = 0; for (const e of await page.locator('.pk-strikes > *').all()) { const r = await e.boundingBox(); if (!r) continue; const at = [r.x + r.width / 2, r.y + r.height / 2]; if (size === 'phone') await page.touchscreen.tap(...at); else await page.mouse.move(...at); await wait(900);
  const clip = size === 'phone' ? { x: 0, y: 180, width: 390, height: 340 } : { x: 420, y: 60, width: 890, height: 620 }; if (await page.locator('.t-inspect').count() === 0) await page.screenshot({ path: `${out}-on${k++}.png`, clip }); if (size === 'phone') { await page.keyboard.press('Escape'); await page.touchscreen.tap(195, 20); } else await page.mouse.move(4, 500); await wait(350); if (k > 4) break; }
await close(); console.log('done', k);
