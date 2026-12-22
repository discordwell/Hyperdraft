const S = async () => { const s = await page.evaluate(async (i) => { const p = await (await fetch('/api/table/' + i + '?since=999999')).json(); return { last: p.last, m: p.moves.filter((m) => !m.why_not).map((m) => m.id) } }, page.url().split('/').pop()); return s.last + ' ' + s.m.join(' ') }
const out = [await S()], mv = (await S()).split(' ').find((m) => m.startsWith('guard:')); const [b, a] = mv.slice(6).split('>')
const box = (id) => page.evaluate((id) => { const e = [...document.querySelectorAll(`[data-thing="${id}"]`)].find((x) => x.getBoundingClientRect().width > 3 && !x.closest('[data-ghost]')); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }, id)
await drag(await box(b), await box(a)); out.push('guard ' + await S()); await shot('ub1')
const homes = await page.evaluate(() => { const r = document.querySelector('[data-place="home"]').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
for (const [fx, fy] of [[.5, .5], [.1, .5], [.9, .8]]) {
  if (!(await S()).includes('unguard')) { await drag(await box(b), await box(a)) }
  await drag(await box(b), { x: homes.x + homes.w * fx, y: homes.y + homes.h * fy }); out.push(fx + ' home ' + (await S()).includes('unguard') + ' ' + (await state()).buttons.slice(-3).join('/')); await shot('ub' + fx); await page.keyboard.press('Escape'); await wait(400) }
return out
