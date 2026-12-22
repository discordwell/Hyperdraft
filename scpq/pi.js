page.setDefaultTimeout(40000)
await start({ level: 'regular', seed: 11, deck: 'nightshift', foe_deck: 'graves' }); await idle()
const p = await page_(), m = p.moves.filter((m) => m.kind === 'play' && !m.placement && !m.targets.length && !m.why_not), out = [m.map((x) => x.id + ' ' + x.label).join(', ')]
const c = await mid(`.t-hand-card[data-thing="${m[0].source}"]`); await page.touchscreen.tap(c.x - 20, c.y); await wait(900); await shot('playit')
const t = await mid('.scp-playit button'); out.push(JSON.stringify(t)); const was = (await page_()).last
await page.touchscreen.tap(t.x, t.y); await wait(1800); out.push(was + ' -> ' + (await page_()).last + ' ' + (await steps()).pop().label); await shot('playit2')
return out.join('\n')
