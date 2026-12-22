// corridor guards on the page: hold the Budget over open ground and over a cell; a fourth door
await start({ deck: 'corridor', foe_deck: 'graves', level: 'regular', seed: 13 }, 'fast'); await idle(); await wait(1500)
const id = await page.evaluate(() => [...document.querySelectorAll('[data-thing]')].find((e) => /Midnight Budget/.test(e.innerText ?? ''))?.dataset.thing)
const card = `[data-thing="${id}"]`, w = page.viewportSize().width, phone = w < 500, out = [id]
const try_ = async (name, to) => {
  await drag(card, to, 700); await shot(`m-budget-${name}-${w}`); await page.mouse.up(); await wait(1500)
  const p = await page_(), s = (await steps()).at(-1); out.push([name, p.last, s.label, s.board.you.money, s.board.you.table.length, s.board.cells.map((c) => c.card)])
  const u = page.locator('.t-undo'); if (p.last > 0) { await u.click(); await wait(1500) }
}
await try_('cellar', phone ? { x: 200, y: 600 } : { x: 500, y: 760 })
await try_('slab', phone ? { x: 100, y: 275 } : { x: 700, y: 560 })
await try_('cell', phone ? { x: 270, y: 390 } : { x: 860, y: 350 })
return out
