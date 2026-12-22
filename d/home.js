const S = async () => page.evaluate(async (i) => { const p = await (await fetch('/api/table/' + i + '?since=999999')).json(); return p.moves.filter((m) => !m.why_not).map((m) => m.id).join(' ') }, page.url().split('/').pop())
const out = []; await press('All attack'); await wait(600); out.push(await S())
const h = await page.evaluate(() => { const r = document.querySelector('[data-place="home"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
await drag('Hypnotic Specter', h); await wait(500); out.push(await S()); await shot('hm'); return out
