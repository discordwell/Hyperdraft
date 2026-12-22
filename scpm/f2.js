const p = await page_(), no = p.moves.find((m) => m.why_not && m.kind === 'door'), w = page.viewportSize().width
const a = await mid(`[data-thing="${no.source}"]`), b = await mid('[data-place="door/2"]')
const cdp = await page.context().newCDPSession(page), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
await t('touchStart', a.x, a.y); await wait(80)
for (let i = 1; i <= 12; i++) { await t('touchMove', a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(40) }
await wait(300); const held = await page.evaluate(() => document.querySelector('.t-note')?.innerText); await shot('m-fourth-held-390')
await t('touchEnd'); const seen = []
for (let i = 0; i < 6; i++) { await wait(120); seen.push(await page.evaluate(() => document.querySelector('.t-note')?.innerText ?? null)) }
return [held, seen, (await page_()).last, (await steps()).at(-1).label]
