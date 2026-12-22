ctx.ui = async (id, peek) => {
  const p = await page_(), m = p.moves.find((x) => x.id === id); if (!m) return 'no such move ' + id
  const b = page.locator(`.t-board button[data-move="${id}"]`)
  if (m.kind === 'end_turn') { if (peek) return; await page.locator('.t-controls .t-end').click(); return 'end' }
  if (await b.count()) { await b.first().hover(); await wait(450); if (peek) { await shot(peek) } await b.first().click(); return 'button' }
  const from = m.source ? `[data-thing="${m.source}"]` : '.scp-tokens'
  const to = m.placement ? `.t-board [data-place="${m.placement}"]` : m.targets.length ? `.t-board [data-thing="${m.targets[0]}"]` : null
  let goal = to ? await mid(to) : { x: 760, y: 560 }
  const spot = await page.evaluate((sel) => { const e = [...document.querySelectorAll('.t-board ' + sel)].find((x) => !x.hasAttribute('data-ghost')); const r = e.getBoundingClientRect(); for (const [a, c] of [[.5, .5], [.15, .5], [.1, .3], [.85, .5], [.5, .15]]) { const x = r.left + r.width * a, y = r.top + r.height * c; if (document.elementFromPoint(x, y)?.closest(sel)) return { x, y } } return { x: r.left + 9, y: r.top + r.height / 2 } }, from)
  if (peek) { await drag(spot, goal, 700); await shot(peek); await page.mouse.up() } else await drag(spot, goal)
  if (m.placement && m.targets.length) { await wait(400); const g = await mid(`.t-board [data-thing="${m.targets[0]}"]`); if (g) { await page.mouse.move(g.x, g.y); await wait(200); await page.mouse.click(g.x, g.y) } }
  return 'dragged'
}
ctx.go = async (ids, name) => { const out = []; for (const id of [].concat(ids)) { const was = (await page_()).last; out.push(id + ': ' + await ctx.ui(id)); for (let i = 0; i < 20 && (await page_()).last === was; i++) await wait(100); if ((await page_()).last === was) { out.push('NOT MADE'); await shot('notmade'); break } await wait(300) } await idle(); await wait(500); if (name) await shot(name); return out.join('\n') + '\n' + await st() + '\n' + (await problems()).join('\n') }
// what is told of the steps since
ctx.told = async (n) => (await steps()).slice(-n).map((s) => `${s.by} ${s.kind} ${s.label} ${JSON.stringify(s.beats.map((b) => b.what + (b.n ? ' ' + b.n : '')))}`).join('\n')
return 'ok'
