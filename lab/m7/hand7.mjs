// hand7.mjs [desk|phone] : a browser that stays, told what to do in lines written to /tmp/m7-do (appended): go <path> | click x y | drag x1 y1 x2 y2 | move x y | key K | wait ms | shot name | eval js | film name / cut
import { open } from '~/tools/browse.mjs'; import { film as real, listenIn } from '~/tools/film.mjs'; import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs'
const size = process.argv[2] ?? 'desk', base = `http://127.0.0.1:${process.env.PORT ?? 5195}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = (s) => appendFileSync('/tmp/m7-did', `${s}\n`)
writeFileSync('/tmp/m7-do', ''); writeFileSync('/tmp/m7-did', '')
const { page, problems, close } = await open({ size, delay: 40 }); await listenIn(page)
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]') } catch { /* none */ } })
let at = 0, reel = null
for (;;) {
  const lines = readFileSync('/tmp/m7-do', 'utf8').split('\n').slice(0, -1)
  if (at >= lines.length) { await wait(60); continue }
  const line = lines[at++], [how, ...a] = line.split(' '), n = a.map(Number)
  try {
    if (how === 'quit') { out(`did ${at} quit`); break }
    if (how === 'go') { await page.goto(base + a[0]); await wait(1500) }
    if (how === 'click') { await page.mouse.move(n[0], n[1], { steps: 4 }); await wait(120); await page.mouse.click(n[0], n[1]) }
    if (how === 'tap') await page.touchscreen.tap(n[0], n[1])
    if (how === 'drag') { await page.mouse.move(n[0], n[1]); await wait(150); await page.mouse.down(); await page.mouse.move((n[0] + n[2]) / 2, (n[1] + n[3]) / 2, { steps: 8 }); await page.mouse.move(n[2], n[3], { steps: 8 }); await wait(350); await page.mouse.up() }
    if (how === 'still') await page.emulateMedia({ reducedMotion: a[0] === 'on' ? 'reduce' : 'no-preference' })
    if (how === 'move') await page.mouse.move(n[0], n[1], { steps: 6 })
    if (how === 'key') await page.keyboard.press(a[0])
    if (how === 'wait') await wait(n[0])
    if (how === 'shot') await page.screenshot({ path: `~/lab/m7/out/hand/${a[0]}.jpg`, quality: 80, type: 'jpeg' })
    if (how === 'film') { reel = await real(page, `~/lab/m7/out/shots/${a[0]}`, { width: 1152 }); await wait(200) }
    if (how === 'mark') reel?.mark(a.join(' '))
    if (how === 'cut') { out(JSON.stringify(await reel.end()).slice(0, 1500)); reel = null }
    if (how === 'eval') out(JSON.stringify(await page.evaluate(a.join(' '))))
    if (how === 'problems') out(JSON.stringify(await problems()))
  } catch (e) { out(`WRONG ${line}: ${String(e).slice(0, 200)}`) }
  out(`did ${at} ${line.slice(0, 60)}`)
}
await close()
