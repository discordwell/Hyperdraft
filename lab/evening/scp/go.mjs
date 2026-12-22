// node go.mjs size url|new:Level step step ...
// steps: s:name shot | c:sel click | t:text click button w/ text | k:key | w:ms | d:selA>>selB drag | h:sel hover | r text | e:js eval
import { open } from '~/tools/browse.mjs'
const [size, where, ...steps] = process.argv.slice(2)
const { page, shot, problems, close } = await open({ size })
if (where.startsWith('new')) {
  const [, level, me, foe] = where.split(':')
  await page.goto('http://127.0.0.1:8141/draft/scp'); await page.waitForTimeout(2000)
  if (me) await page.locator('.t-seat-deck', { hasText: me }).first().click()
  if (foe) await page.locator('.t-seat-deck', { hasText: foe }).last().click()
  await page.locator('.t-button', { hasText: level }).first().click(); await shot('door-'+size); await page.click('.t-start'); await page.waitForTimeout(4000)
} else { await page.goto('http://127.0.0.1:8141/play/' + where); await page.waitForTimeout(3500) }
console.log(page.url())
if (await page.locator('.t-intro .t-close').count()) { await page.locator('.t-intro .t-close').click(); await page.waitForTimeout(500) }
const at = async (s) => { if (/^\d+,\d+$/.test(s)) { const [x, y] = s.split(',').map(Number); return { x, y } } const b = await page.locator(s).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
const cdp = size==='phone' ? await page.context().newCDPSession(page) : null
const pt = async (type, p) => cdp ? cdp.send('Input.dispatchTouchEvent', { type: {down:'touchStart',move:'touchMove',up:'touchEnd'}[type], touchPoints: type==='up'?[]:[{x:p.x,y:p.y}] }) : type==='move'? page.mouse.move(p.x,p.y): page.mouse[type]()
for (const st of steps) { const i = st.indexOf(':'), op = i<0?st:st.slice(0, i), a = st.slice(i + 1)
  try {
    if (op === 'p') { const [n, where] = a.split('@'); const el = page.locator('.scp-hand .t-thing', { hasText: n }).first(); const b = await el.boundingBox(); const p = { x: b.x + Math.min(40, b.width / 2), y: b.y + Math.min(100, b.height / 2) }, q = where ? await at(where.length < 3 ? `[data-place='cell/${where}']` : where) : cdp ? { x: 195, y: 430 } : { x: 860, y: 560 }; if (!cdp) { await page.mouse.move(p.x, p.y); await page.waitForTimeout(200) } await pt('down', p); for (let j = 1; j <= 12; j++) { await pt('move', { x: p.x + (q.x - p.x) * j / 12, y: p.y + (q.y - p.y) * j / 12 }); await page.waitForTimeout(25) } await page.waitForTimeout(500); await shot('p-held'); await pt('up', q); await page.waitForTimeout(900); await shot('p-1'); await page.waitForTimeout(1200); await shot('p-2') }
    else if (op === 'end' || op === 'go') { const t0 = Date.now(); const p = op === 'go' ? null : await at('.t-end'); if (op === 'go') await page.locator('button', { hasText: a }).last().click({ timeout: 4000 }); else if (cdp) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); let last = '', n = 0, still = 0; while (Date.now() - t0 < 45000) { await page.waitForTimeout(200); const said = await page.evaluate(() => document.querySelector('.t-strip-said')?.textContent || ''); if (said !== last) { last = said; still = 0; console.log(((Date.now() - t0) / 1000).toFixed(1), said); await page.waitForTimeout(350); await shot('e-' + n++) } else still++; const ask = await page.evaluate(() => [...document.querySelectorAll('.scp-hall button')].filter(b=>b.offsetWidth&&!/Undo|Next/.test(b.textContent)).map(b=>b.textContent).join(' | ')); if (ask && still > 5) { console.log('ASKED', ask); await shot('ask'); break } if (said.startsWith('Your turn') && still > 6 && Date.now() - t0 > 2500) break; if (still > 60) break } console.log('frames', n) }
    else if (op === 'log') console.log((await page.evaluate(() => ['.t-strip-turn','.t-strip-said','.scp-dive'].map(q=>document.querySelector(q)?.innerText).join(' | '))).replace(/\n+/g, ' | '))
    else if (op === 'b') { const p = await at('.scp-tokens'), q = await at(`[data-place='cell/${a}']`); if (!cdp) await page.mouse.move(p.x, p.y); await pt('down', p); for (let j = 1; j <= 12; j++) { await pt('move', { x: p.x + (q.x - p.x) * j / 12, y: p.y + (q.y - p.y) * j / 12 }); await page.waitForTimeout(25) } await page.waitForTimeout(500); await shot('b-held'); await pt('up', q); for (let j=1;j<=4;j++) { await page.waitForTimeout(900); await shot('b-'+j) } await page.waitForTimeout(1500) }
    else if (op === 'film') { const [n, ms, name] = a.split(','); for (let j=0;j<+n;j++) { await shot(name+'-'+j); console.log(name+'-'+j, await page.evaluate(()=>(document.querySelector('.t-strip-said')?.textContent||'')+' / '+(document.querySelector('.scp-says')?.textContent||''))); await page.waitForTimeout(+ms) } }
    else if (op === 's') await shot(a)
    else if (op === 'c') { const p = await at(a); if (cdp) await page.touchscreen.tap(p.x,p.y); else await page.mouse.click(p.x, p.y); await page.waitForTimeout(700) }
    else if (op === 't') { await page.locator('button', { hasText: a }).last().click({ timeout: 4000 }); await page.waitForTimeout(700) }
    else if (op === 'k') { await page.keyboard.press(a); await page.waitForTimeout(700) }
    else if (op === 'w') await page.waitForTimeout(+a)
    else if (op === 'h') { const p = await at(a); if (cdp) { await pt('down', p); await page.waitForTimeout(800) } else { await page.mouse.move(p.x, p.y); await page.waitForTimeout(900) } }
    else if (op === 'up') { await pt('up',{}); await page.waitForTimeout(500) }
    else if (op === 'd' || op === 'dh') { const [x, y] = a.split('>>'); const p = await at(x), q = await at(y); if (!cdp) await page.mouse.move(p.x, p.y); await pt('down', p); for (let j = 1; j <= 12; j++) { await pt('move', { x: p.x + (q.x - p.x) * j / 12, y: p.y + (q.y - p.y) * j / 12 }); await page.waitForTimeout(30) } await page.waitForTimeout(700); if (op === 'dh') await shot('held-' + (globalThis.n = (globalThis.n || 0) + 1)); else { await pt('up', q); await page.waitForTimeout(1500) } }
    else if (op === 'r') console.log((await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 2500))
    else if (op === 'e') console.log(JSON.stringify(await page.evaluate(a)))
  } catch (e) { console.log('FAILED', st, String(e).slice(0, 200)) } }
console.log(await problems()); await close()
