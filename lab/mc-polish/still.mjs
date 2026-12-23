// still.mjs <port> <name> <size>:<seed>[:hover=A|:css=…]…     one picture of each made position, drawn as with a graphics card (GPU=1). DECK FOE LEVEL DPR
import { open, SIZES } from '~/tools/browse.mjs'
import { listenIn } from './steady.mjs'
const [, , port, name, ...which] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (const w of which) {
  const [size, seed, ...more] = w.split(':'); if (!SIZES[size]) { const [a, b] = size.split('x'); SIZES[size] = { width: +a, height: +b } } const { page, shot, problems, close } = await open({ size, delay: 0 }); await listenIn(page); page.setDefaultTimeout(120000)
  const { id } = await post('/api/table', { game: 'minecraft', level: process.env.LEVEL || 'regular', seed: +seed, deck: process.env.DECK ?? 'raider', foe_deck: process.env.FOE ?? 'miner' })
  await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'))
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]'); await page.mouse.click(860, 6); await wait(3500)
  const s = await (await fetch(`${base}/api/table/${id}`)).json(), B = s.steps[s.steps.length - 1].board
  for (const m of more) {
    const [k, v] = m.split('=')
    if (k === 'hover') { const [who, n] = v.split('.'), t = who === 'hand' ? B.you.hand.find((i) => B.cards[i].name === n) : Object.entries(B.cards).find(([, x]) => x.side === who && x.name === n)?.[0]; const r = await page.evaluate((t) => { const r = document.querySelector(`[data-thing="${t}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, t); await page.mouse.move(r.x, r.y - 40, { steps: 3 }); await page.mouse.move(r.x, r.y, { steps: 4 }); await wait(900) }
    if (k === 'js') { console.log(JSON.stringify(await page.evaluate(v))) }
  }
  await page.evaluate(async () => { window.__steady.on(); for (let i = 0; i < 4; i++) await window.__steady.step(40) })
  console.log(await shot(`${name}-${size}-${seed}${more.length ? '-' + more[0].replace(/\W+/g, '') : ''}`), JSON.stringify(await problems())); await close()
}
