process.env.STAY='1'
const [,, name, size, moves, seed, deck, foe] = process.argv
const { page, shot, get, problems, close } = await import('/tmp/finb/t/see.mjs')
const s = await get(); const ok = s.moves.filter(m => !m.why_not)
const box = async (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const send = ok.find(m => m.kind === 'send')
if (send) { const a = await box(`.t-board [data-thing="${send.source}"]`), b = await box('[data-place="street"]')
  if (size === 'phone') { await page.touchscreen.tap(a.x, a.y); await page.waitForTimeout(500); await shot(name + '-held') }
  else { await page.mouse.move(a.x, a.y); await page.waitForTimeout(400); await shot(name + '-hover') } }
const b = await page.evaluate(() => [...document.querySelectorAll('.fi-trader[data-who=foe]')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })[1])
if (b && size === 'desk') { await page.mouse.move(b.x, b.y); await page.waitForTimeout(900); await shot(name + '-look') }
console.log(await problems()); await close()
