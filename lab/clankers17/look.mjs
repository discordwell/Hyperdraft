// look.mjs <desk|phone> <port> <out dir> "<seed> <deck> <foe>[ <js steps file or ->]" ...   opens a scene and takes a picture; each step is js with page, shot, wait, thing(id), byName(name)
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [, , size, port, out, ...scenes] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), A = Object.getPrototypeOf(async () => {}).constructor
for (const sc of scenes) try {
  const [seed, deck, foe, steps] = sc.split(' '), { page, shot, problems, close } = await open({ size, delay: 10, dir: out })
  await page.goto(`${base}/draft/clankers`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 90000 })
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', '["clankers"]'); localStorage.setItem('hyperdraft:table:lesson', '{"clankers":null}')
    return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'clankers', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 90000 }); await wait(3500); await shot(`${seed}-${size}`)
  const api = async () => (await (await page.request.get(`${base}/api/table/${id}`)).json())
  const at = (i) => page.evaluate((i) => { const r = document.querySelector(`.t-board [data-thing="${i}"]`)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, i)
  const tap = async (i) => { const p = typeof i === 'object' ? i : await at(i); await (size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)); await wait(350) }
  if (steps && steps !== '-') console.log(seed, JSON.stringify(await new A('page', 'shot', 'wait', 'api', 'at', 'tap', 'size', 'seed', readFileSync(steps, 'utf8'))(page, shot, wait, api, at, tap, size, seed)))
  const wide = await page.evaluate(() => [...document.querySelectorAll('.clk-duo, .clk-will, .clk-ring, .clk-sign, .clk-sums, .clk-pips')].map((e) => [String(e.className.baseVal ?? e.className).slice(0, 40), e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.right > innerWidth - 7.5 || r.left < 7.5)).map(([c, r]) => `${c} ${r.left.toFixed(1)}..${r.right.toFixed(1)}`))
  console.log(seed, size, 'nearer than 8 px:', wide.join(' | '), '|| wrong:', (await problems()).slice(0, 5).join(' | ')); await close()
} catch (e) { console.log(sc, String(e).slice(0, 400)) }
