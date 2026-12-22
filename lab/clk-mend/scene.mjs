import { open } from '~/tools/browse.mjs'
const [, , port, size, names] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const wide = ['build', 'weld', 'yard', 'run', 'set up', 'act', 'pick', 'climb', 'block', 'hold', 'keep', 'end'], war = ['weld', 'yard', 'build', 'run', 'set up', 'act', 'pick', 'climb', 'send_all', 'fight', 'block', 'hold', 'keep', 'end']
const S = {
  held: { deck: 'mirth', foe: 'ethos', order: wide, want: (b) => b.phase === 'blocks' && b.to_move === 'you' && b.you.robots.some((r) => b.cards[r].held_by) && b.attack?.lanes.length },
  mine: { deck: 'mirth', foe: 'ethos', order: wide, want: (b) => b.active === 'you' && b.phase === 'building' && b.you.robots.some((r) => b.cards[r].held_by) },
  pick: { deck: 'mirth', foe: 'forge', order: ['set up', ...war], want: (b, m) => b.question?.side === 'you' && /yard/.test(b.question.words) && m.some((x) => x.kind === 'pick' && x.targets.length) },
  won: { deck: 'forge', foe: 'bulwark', order: war, want: () => false },
  end: { deck: 'forge', foe: 'bulwark', order: war, want: (b, m) => m.some((x) => x.kind === 'fight') && b.attack?.ends_the_match && b.foe.robots.some((r) => /Sergeant/.test(b.cards[r].name)) },
}
const { page, shot, problems, close } = await open({ size, delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
for (const key of names.split(',')) {
  const c = S[key]; let found = null
  for (let seed = 1; seed < 40 && !found; seed++) {
    const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: c.deck, foe_deck: c.foe, seed }); let last = -1, board = null
    for (let n = 0; n < 260; n++) {
      const p = await api(`/api/table/${id}?since=${last}&wait=5`); last = p.last; if (p.steps?.length) board = p.steps.at(-1).board
      if (p.over) { if (key === 'won' && p.over.won) found = { id, seed, p, board }; break } if (p.turn !== 'you') { await wait(30); continue }
      const ok = p.moves.filter((m) => !m.why_not); if (c.want(board, ok)) { found = { id, seed, p, board }; break }
      const m = c.order.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok.find((o) => o.kind === 'end') ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
    }
  }
  if (!found) { console.log(key, 'not found'); continue }
  const { id, p, board } = found; console.log(key, size, 'seed', found.seed, 'turn', board.turn, id)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot(`mend-${key}-${size}-1`)
  const at = (t) => page.evaluate((i) => { const r = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * 0.55 } }, t)
  const notes = () => page.evaluate(() => [...document.querySelectorAll('.t-note, [class*=t-note]')].map((e) => e.textContent).join(' / '))
  if (key === 'won') { const now = await api(`/api/table/${id}?since=0`); console.log('  over', JSON.stringify(now.over)); await wait(2500); await shot(`mend-won-${size}`); console.log('  told:', await page.evaluate(() => document.querySelector('.t-over')?.textContent.slice(0, 300))); await page.evaluate(() => [...document.querySelectorAll('.t-over button')].find((b) => /look/i.test(b.textContent))?.click()); await wait(1000); await page.locator('.t-strip button[aria-label], .t-strip button').first().click().catch(() => {}); await wait(900); await shot(`mend-won-${size}-log`); console.log('  log:', await page.evaluate(() => [...document.querySelectorAll('[role=dialog] li, .t-log *')].map((e) => e.textContent).filter((t) => /workshop/.test(t)).slice(-4).join(' // ').slice(0, 700))) } else if (key === 'held' || key === 'mine') {
    const r = board.you.robots.find((x) => board.cards[x].held_by), a = key === 'held' ? await at(board.attack.lanes[0].attacker) : { x: page.viewportSize().width * 0.3, y: page.viewportSize().height * 0.5 }, f = await at(r)
    console.log('  refused:', JSON.stringify(p.moves.filter((m) => m.why_not && m.source === r).map((m) => [m.label, m.why_not])))
    if (touch) { await page.touchscreen.tap(f.x, f.y); await wait(300) } else { await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(f.x + (a.x - f.x) * i / 10, f.y + (a.y - f.y) * i / 10); await wait(15) } await wait(250); await page.mouse.up(); await wait(150) }
    console.log('  said:', await notes()); await shot(`mend-${key}-${size}-2`)
  } else if (key === 'pick') {
    const m = p.moves.find((x) => !x.why_not && x.targets.length), t = await at(m.targets[0]); if (touch) await page.touchscreen.tap(t.x, t.y); else await page.mouse.click(t.x, t.y); await wait(900)
    console.log('  button:', await page.locator('.t-end').first().textContent()); await shot(`mend-${key}-${size}-2`)
  } else {
    await page.locator('.t-end').first().click(); await wait(6000); const now = await api(`/api/table/${id}?since=0`); console.log('  over', JSON.stringify(now.over)); await shot(`mend-${key}-${size}-2`)
    console.log('  told:', await page.evaluate(() => document.querySelector('.t-over')?.textContent.slice(0, 300)))
  }
  for (const x of await problems()) console.log('  !', x)
}
await close()
