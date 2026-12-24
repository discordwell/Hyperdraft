// looks.mjs PORT TAG "size:seed[:step,step]" ...   pictures of set scenes, several in one browser per size. steps: say:<css> (held under the pointer), end, x
import { open } from '~/lab/fin19/browse.mjs'
const [, , port, tag, ...jobs] = process.argv, base = `http://127.0.0.1:${port}`
const by = {}; for (const j of jobs) { const [size, seed, ...steps] = j.split(':'); (by[size] ??= []).push([seed, steps.join(':').split(',').filter(Boolean)]) }
for (const size in by) {
  const { page, shot, problems, close } = await open({ size, delay: 0 }); page.setDefaultTimeout(60000)
  await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:finance:attacked', 'true') })
  for (const [seed, steps] of by[size]) {
    const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: +seed, deck: 'Bull Run', foe_deck: 'Bear Raid' }) })).json()
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await page.waitForTimeout(+(process.env.WAIT ?? 3000))
    await shot(`${tag}-${size}-${seed}`)
    console.log(size, seed, JSON.stringify(await page.evaluate(() => ({ rate: document.querySelector('.fi').dataset.rate, flags: [...document.querySelectorAll('.fi-flag')].map((f) => [f.querySelector('.fi-flag-cloth').textContent, f.dataset.say, ...[...f.querySelectorAll('.fi-pays')].map((p) => p.dataset.who + ' ' + p.textContent + ' ' + p.dataset.say)]), red: [...document.querySelectorAll('.fi-red')].map((r) => r.dataset.say) }))), JSON.stringify(await problems()))
    const cdp = size === 'phone' ? await page.context().newCDPSession(page) : null; let hx = 0, hy = 0
    const box = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = (e.querySelector('.fi-drawn') ?? e).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.5 } }, sel)
    const to = async (x, y, ms = 200) => { const [ax, ay] = [hx, hy], n = Math.max(3, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { hx = ax + (x - ax) * i / n; hy = ay + (y - ay) * i / n; cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: hx, y: hy }] }) : await page.mouse.move(hx, hy); await page.waitForTimeout(ms / n) } }
    const sel = (a) => /^[.\[]/.test(a) ? a : `.fi-trader[aria-label*="${a}"], .t-hand-card[aria-label^="${a}"]`
    for (const s of steps) {
      const [what, a, b] = s.split('=')
      if (what === 'end') { await page.locator('.t-controls .t-end').click(); await page.waitForTimeout(+(a ?? 6000)); await shot(`${tag}-${size}-${seed}-end`) }
      if (what === 'take') { const p = await box(sel(a)); [hx, hy] = [p.x, p.y]; cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }) : (await page.mouse.move(p.x, p.y), await page.mouse.down()); await page.waitForTimeout(80) }
      if (what === 'over') { const p = await box(sel(a)); await to(p.x, p.y + +(b ?? 0), 350) }
      if (what === 'by') await to(hx, hy + +a, 130)
      if (what === 'at') { const [x, y] = a.split('/').map(Number); await to(x, y, 300) }
      if (what === 'at2') { const [x, y] = a.split('/').map(Number); if (cdp) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) } else await page.mouse.click(x, y) }
      if (what === 'touch') { const r = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; return { x, y, w: b.width, h: b.height, hit: [[0, 0], [-18, 0], [18, 0], [0, 18], [0, -14], [0, 24]].map(([i, j]) => document.elementFromPoint(x + i, y + j)?.className) } }, s.slice(6)); console.log(JSON.stringify(r)); if (r) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + 10, y: r.y + 12 }] }); await page.waitForTimeout(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) } }
      if (what === 'let') { cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : await page.mouse.up() }
      if (what === 'wait') await page.waitForTimeout(+a)
      if (what === 'shot') await shot(`${tag}-${size}-${seed}-${a}`)
      if (what === 'where') console.log(size, seed, a, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.fi-trader')].map((t) => { const r = (t.querySelector('.fi-drawn') ?? t).getBoundingClientRect(); return `${t.dataset.who} ${t.getAttribute('aria-label')?.split(',')[0]} ${Math.round(r.left + r.width / 2)},${Math.round(r.bottom)} w${Math.round(r.width)}` }))))
    }
  }
  await close()
}
