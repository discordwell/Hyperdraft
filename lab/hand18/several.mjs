// several.mjs SIZE SEED OPEN(sel;sel) PICKS(sel;sel) [make] : opens a question, presses what is chosen one after another, a picture after each
import { open, wait } from './lib.mjs'
const [size, seed, opens, picks, make = ''] = process.argv.slice(2)
const p = await open(size, { pace: 'normal' }), id = await p.start(9000 + Number(seed)), T = `s${seed}`
const say = async (w) => console.log(w, '| btn', await p.page.locator('.t-end:visible, .pk-spread-head .t-button:visible, .pk-asked:visible').allInnerTexts().then((x) => x.join(' / ')), '| marks', await p.page.locator('.t-chosen').count(), '| hp', await p.page.locator('.pk-front .pk-hp').evaluateAll((x) => x.map((e) => e.getAttribute('aria-label')).join(' ; ')), '| wide', await p.page.evaluate(() => document.documentElement.scrollWidth))
const go = async (sel0) => { const [sel, onto] = sel0.split('>'); const [, s, n] = /^(.*?)(?:@(\d+))?$/.exec(sel.replace(/_/g, ' ').replace(/\^=([^\]]+)\]/g, '^="$1"]')); if (!s.startsWith('+')) return p.press(s, Number(n ?? 0))
  const [x, y] = await p.mid(s.slice(1), Number(n ?? 0)), to = onto ? await p.mid(onto.replace(/_/g, ' '), 0) : p.touch ? [200, 380] : [864, 420], step = (i) => [x + (to[0] - x) * i / 8, y + (to[1] - y) * i / 8]
  if (p.touch) { await p.fdown(x, y); await wait(60); for (let i = 1; i < 9; i++) { const [a, b] = step(i); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a, y: b, radiusX: 11, radiusY: 11 }] }); await wait(20) } await wait(80); await p.fup() }
  else { await p.page.mouse.move(x, y); await p.page.mouse.down(); for (let i = 1; i < 9; i++) { await p.page.mouse.move(...step(i)); await wait(16) } await wait(80); await p.page.mouse.up() } }
for (const s of opens.split(';')) { await go(s); await wait(900) }
await wait(900); await say('open'); await p.shot(`${T}-0`)
for (const [i, s] of picks.split(';').entries()) { if (!s) continue; await go(s); await wait(450); await say(`after ${s}`); await p.shot(`${T}-${i + 1}`) }
if (make) { const t = Date.now(); await go(make); for (let i = 0; i < 12; i++) { await wait(Math.max(0, i * 200 + 60 - (Date.now() - t))); await p.shot(`${T}-m${String(i).padStart(2, '0')}`) }
  await wait(1500); await say('made'); const s = await p.api(`/api/table/${id}?since=0`); console.log(s.steps.map((x) => `${x.kind} ${x.label}`).slice(-9).join(' ; '))
  console.log('log', await p.page.evaluate(() => [...document.querySelectorAll('.t-strip, .t-line, .t-log')].map((e) => e.innerText).join(' || ').slice(0, 600)))
  if (await p.page.locator('.t-undo:not([aria-disabled])').count()) { await p.press('.t-undo'); await wait(1600); await say('undone'); await p.shot(`${T}-u`) } else console.log('no undo') }
console.log(p.wrong); await p.close()
