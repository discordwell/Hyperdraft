page.setDefaultTimeout(40000)
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
await start({ level: 'regular', seed: 33, deck: 'graves', foe_deck: 'corridor' })
await move('run:0'); await wait(1500); for (let i = 0; i < 20; i++) { const p = await page_(); if (p.turn === 'you') break; await wait(200) }
await page.reload(); await page.waitForSelector('.scp-way'); await wait(1500)
const look = () => page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) }; const u = r(document.querySelector('.scp-scene .t-undo')); return { undo: u, ways: [...document.querySelectorAll('.scp-way')].map((e) => { const w = r(e); return [e.textContent, w, w[2] > u[0] && w[0] < u[2] && w[3] > u[1] && w[1] < u[3] ? 'COVERED' : 'free'] }) } })
const out = [await look()]
for (const word of ['The Door That Opens Sideways, for 2 cards', 'The Borrowed Lock', 'The Defector in Blue']) { await page.evaluate((word) => { const w = document.querySelector('.scp-way'), c = w.cloneNode(true); (c.querySelector('small') ?? c.querySelector('span')).textContent = word; w.after(c) }, word); out.push(await look()) }
await shot('ways'); return JSON.stringify(out)
