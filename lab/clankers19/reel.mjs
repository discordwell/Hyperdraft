// reel.mjs <desk|phone> <port> <out dir> "<scene seed> <deck> <foe> <what: end|card:Name|all> [ms]" ...   films one move of each scene
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , size, port, out, ...scenes] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
for (const sc of scenes) try {
  const [seed, deck, foe, what, ms] = sc.split(' '), { page, shot, problems, close } = await open({ size, delay: 20, dir: out }); await listenIn(page)
  await page.goto(`${base}/draft/clankers`); await page.waitForSelector('.t-start, .t-door-ready')
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', '["clankers"]'); localStorage.setItem('hyperdraft:table:lesson', '{"clankers":null}')
    return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'clankers', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3000); await shot(`${seed}-before`)
  const now = async () => (await (await page.request.get(`${base}/api/table/${id}`)).json()), s = await now(), tap = async (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  const reel = await film(page, `${out}/${seed}-${size}`, { width: 1100 })
  const press = async (say) => { reel.mark(say); const b = page.locator('.t-controls .t-end').first(); await (touch ? b.tap() : b.click()); if (!touch) await page.mouse.move(5, 5) }
  if (what === 'end') await press('End turn')
  else if (what.startsWith('card:')) {
    const n = what.slice(5).replace(/_/g, ' '), m = s.moves.find((m) => m.kind === 'run' && m.label.includes(n)), r = await page.evaluate((i) => { const r = document.querySelector(`.t-board [data-thing="${i}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, m.source)
    const spot = m.targets.length ? await page.evaluate((i) => { const r = document.querySelector(`.t-board [data-thing="${i}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, m.targets[0]) : await page.evaluate(() => { const b = document.querySelector('.t-board').getBoundingClientRect(); return [0.52, 0.44, 0.6, 0.36, 0.66, 0.28].flatMap((h) => [0.5, 0.3, 0.7, 0.12, 0.88, 0.04, 0.96].map((w) => ({ x: b.left + b.width * w, y: b.top + b.height * h }))).find((s) => !document.elementFromPoint(s.x, s.y)?.closest('[data-thing], button, a')) })
    if (touch) { await tap(r.x, r.y); await wait(400); reel.mark(`run ${n}`); await tap(spot.x, spot.y) }
    else { await page.mouse.move(r.x, r.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(r.x + (spot.x - r.x) * i / 8, r.y + (spot.y - r.y) * i / 8); await wait(20) } await wait(500); reel.mark(`run ${n}`); await page.mouse.up(); await page.mouse.move(5, 5) }
  } else if (what === 'all') { const b = page.locator('.t-board button, .t-controls button').filter({ hasText: /all/i }).first(); await (touch ? b.tap() : b.click()); await wait(1800); await press('Attack') }
  await wait(Number(ms ?? 5200)); console.log(seed, (await now()).last === s.last ? 'NOTHING HAPPENED' : '', JSON.stringify(await reel.end()), (await problems()).slice(0, 4).join(' | ')); await shot(`${seed}-after`); await close()
} catch (e) { console.log(sc, String(e).slice(0, 300)) }
