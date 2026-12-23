const fs = await import('node:fs'), P = JSON.parse(fs.readFileSync('~/lab/scp-8/parked.json')), out = []
const go = async (n) => { await page().goto(`${B}/play/${P[n]}`); await page().waitForSelector('.t-play', { timeout: 20000 }); await wait(4200); out.push(`== ${n}`) }
const told = () => page().evaluate(() => { const r = document.querySelector('.t-read'); return r ? `${r.querySelector('.t-read-face') ? '[FACE] ' : ''}${r.querySelector('.t-read-words')?.innerText.replace(/\n+/g, ' | ')}` : '-- NOTHING' })
const seen = () => page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await seen()
const hover = async (sel, name) => { const b = await box(sel); if (!b) return out.push(`  ${sel} not there`); await page().mouse.move(5, 460); await wait(120); await page().mouse.move(b.x - 1, b.y); await page().mouse.move(b.x, b.y); await wait(900); out.push(`  ${sel}: ${await told()}`); if (name) await shot(name) }
await go('house'); await hover('[data-place="cell/1"]', 'm-curtain-1728'); await hover('.scp-own-pile + .scp-own-pile'); await hover('.scp-own-pile')
await go('last'); await hover('.scp-doorway[data-now]', 'm-cloth-1728'); await hover('.scp-risk')
await go('nobody'); await hover('.scp-ahead-cell', 'm-ahead-1728')
await go('knownlie'); await hover('.scp-ahead-door', 'm-door-1728'); await hover('.scp-ahead-cell')
if (P.crowd) { await go('crowd'); await shot('m-crowd-1728') }
await page().goto(`${B}/draft/scp/wiki#signs`); await page().waitForSelector('.wiki-card'); await wait(2500); await page().evaluate(() => [...document.querySelectorAll('h2, h3')].find((h) => /The signs/.test(h.textContent))?.scrollIntoView()); await wait(800); await shot('m-wiki-1728')
await fresh(390, 844); await page().goto(`${B}/draft/scp`); await seen()
const press = async (x, y) => { await down(x, y); await wait(750); const t = await told(); await up(); await wait(100); await page().keyboard.press('Escape'); await wait(250); return t }
if (P.crowd) { await go('crowd'); await shot('m-crowd-390'); for (let x = 35; x < 290; x += 16) out.push(`  crew ${x}: ${(await press(x, 610)).slice(0, 90)}`) }
await go('heat'); for (const s of ['.scp-cell[data-monster]', '.scp-heat', '.scp-bait', '.scp-laid-known']) { const all = await page().evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }), s); for (const [x, y] of all) out.push(`  ${s}: ${(await press(x, y)).slice(0, 200)}`) }
await page().goto(`${B}/draft/scp/wiki#signs`); await page().waitForSelector('.wiki-card'); await wait(2500); await page().evaluate(() => [...document.querySelectorAll('h2, h3')].find((h) => /The signs/.test(h.textContent))?.scrollIntoView()); await wait(800); await shot('m-wiki-390')
return out.join('\n') + problems().join('\n')
