// endstill.mjs <port> <name> <size>:<seed>:<how>…   the last page as it stands, at full size, and seen again after a look back. how: end | A>B (a drag)
import { open, SIZES } from '~/tools/browse.mjs'
import { listenIn } from './steady.mjs'
const [, , port, name, ...which] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (const w of which) {
  const [size, seed, how] = w.split(':'); if (!SIZES[size]) { const [a, b] = size.split('x'); SIZES[size] = { width: +a, height: +b } }
  const { page, shot, problems, close } = await open({ size, delay: 0 }); await listenIn(page); page.setDefaultTimeout(120000)
  const { id } = await post('/api/table', { game: 'minecraft', level: 'regular', seed: +seed, deck: process.env.DECK ?? 'raider', foe_deck: process.env.FOE ?? 'miner' })
  await page.goto(base + '/draft'); await page.evaluate((calm) => localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'))
  if (process.env.CALM) await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]'); await wait(2500)
  if (how === 'end') await page.evaluate(() => document.querySelector('.t-controls .t-end').click())
  else {
    const s = await (await fetch(`${base}/api/table/${id}`)).json(), B = s.steps[s.steps.length - 1].board, [a, b] = how.split('>')
    const el = (q) => (q === 'me' ? `[data-thing="${B.you.id}"]` : q.startsWith('base') ? `[data-place="${q}"]` : `[data-thing="${Object.entries(B.cards).find(([, x]) => x.side === 'you' && x.name === q && x.lane !== undefined || x.side === 'you' && x.name === q)[0]}"]`)
    const at = (q) => page.evaluate((e) => { const r = document.querySelector(e).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, el(q)), [p, z] = [await at(a), await at(b)]
    await page.mouse.move(...p); await wait(200); await page.mouse.down(); await page.mouse.move(...z, { steps: 8 }); await wait(400); await page.mouse.up()
  }
  await page.waitForSelector('.mc-end'); await wait(5000)
  const say = () => page.evaluate(() => { const r = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && [b.left, b.top, b.width, b.height].map(Math.round).join() }; return { over: r('.mc'), spot: r('.mc-end-spot'), sign: r('.mc-end-sign'), words: r('.mc-end-words'), world: r('.mc-world'), down: document.querySelector('.mc').style.getPropertyValue('--down'), heads: [...document.querySelectorAll('.mc-body[data-kind=mob]')].map((e) => Math.round(e.getBoundingClientRect().top)) } })
  console.log(size, seed, JSON.stringify(await say()), await shot(`${name}-${size}-${seed}`))
  if (process.env.BACK) {
    await page.click('.t-end-back'); await wait(2500); await shot(`${name}-${size}-${seed}-back`)
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /You won|The end/.test(b.textContent))?.click()); await wait(3000); console.log(JSON.stringify(await say()), await shot(`${name}-${size}-${seed}-again`))
  }
  console.log(JSON.stringify(await problems())); await close()
}
