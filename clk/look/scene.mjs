// scene.mjs <size> <scene,scene>  : plays through the API until the scene's `want` holds, shows the page there and does its acts
import { open } from '~/tools/browse.mjs'
const [, , size, names] = process.argv, base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const wide = ['build', 'weld', 'yard', 'run', 'set up', 'act', 'pick', 'climb', 'block', 'hold', 'keep', 'end'], war = ['weld', 'yard', 'build', 'run', 'set up', 'act', 'pick', 'climb', 'send_all', 'fight', 'block', 'hold', 'keep', 'end']
const tall = ['weld', 'yard', 'run', 'set up', 'act', 'pick', 'hold', 'keep', 'build', 'end'], me = (b) => b.active === 'you'
const S = {
  lanes: { deck: 'forge', foe: 'mirth', order: ['build', 'keep', 'hold', 'end'], want: (b) => b.phase === 'blocks' && b.attack?.lanes.length >= 7, acts: ['block'] },
  few: { deck: 'bulwark', foe: 'forge', order: wide, want: (b) => b.phase === 'blocks' && b.attack?.lanes.length === 2 && b.you.robots.length >= 2, acts: ['block'] },
  swarm: { deck: 'mirth', foe: 'forge', order: wide, want: (b) => me(b) && b.you.robots.length >= 9 && b.phase === 'building', acts: ['send_all'] },
  tall: { deck: 'forge', foe: 'bulwark', order: tall, want: (b) => me(b) && b.you.robots.some((r) => b.cards[r].parts.length >= 3), acts: ['weld', 'send'] },
  ask: { deck: 'forge', foe: 'mirth', order: ['run', ...wide], want: (b) => b.question?.side === 'you', acts: ['pick'] },
  yard: { deck: 'bulwark', foe: 'mirth', order: war.filter((k) => k !== 'yard'), want: (b) => me(b) && b.phase === 'building' && b.yard.length >= 4, acts: ['yard'] },
  climb: { deck: 'mirth', foe: 'ethos', order: ['build', 'climb', 'keep', 'hold', 'end'], want: (b, m) => me(b) && b.you.robots.length >= 3 && m.some((x) => x.kind === 'climb'), acts: ['climb'] },
  down: { deck: 'mirth', foe: 'ethos', order: ['build', 'climb', 'keep', 'hold', 'end'], want: (b, m) => me(b) && m.some((x) => x.kind === 'down'), acts: ['down'] },
  late: { deck: 'bulwark', foe: 'bulwark', order: wide, want: (b) => me(b) && b.turn >= 25, acts: ['end'] },
  tired: { deck: 'forge', foe: 'ethos', order: wide, want: (b) => [...b.you.robots, ...b.foe.robots].some((r) => b.cards[r].stays_exhausted_next_turn), acts: [] },
  swing: { deck: 'forge', foe: 'bulwark', order: wide, want: (b, m) => me(b) && m.some((x) => x.kind === 'run' && x.targets.length), acts: ['run'] },
  kill: { deck: 'mirth', foe: 'forge', order: war, want: (b, m) => me(b) && m.some((x) => x.kind === 'fight') && b.attack?.ends_the_match, acts: ['fight'] },
  rich: { deck: 'ethos', foe: 'mirth', order: wide, want: (b) => me(b) && b.turn >= 14, acts: ['run', 'weld', 'set up'] },
}
const { page, shot, problems, close } = await open({ size, delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
for (const name of names.split(',')) {
  const [key, seed0] = name.split(':'), c = S[key]; let found = null
  for (let seed = Number(seed0 ?? 1); seed < Number(seed0 ?? 1) + 14 && !found; seed++) {
    const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: c.deck, foe_deck: c.foe, seed }); let last = -1, board = null
    for (let n = 0; n < 260; n++) {
      const p = await api(`/api/table/${id}?since=${last}&wait=5`); last = p.last; if (p.steps?.length) board = p.steps.at(-1).board
      if (p.over) break; if (p.turn !== 'you') { await wait(40); continue }
      const ok = p.moves.filter((m) => !m.why_not); if (c.want(board, ok)) { found = { id, seed, p, board }; break }
      const m = c.order.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok.find((o) => o.kind === 'end') ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
    }
  }
  if (!found) { console.log(name, 'not found'); continue }
  const { id, seed, p } = found, tag = `sc-${size}-${key}`; console.log(tag, 'seed', seed, 'turn', found.board.turn)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1600); await shot(tag); console.log(await page.evaluate(() => [...document.querySelectorAll('button, [role=button], a')].map((b) => [b, b.getBoundingClientRect()]).filter(([b, r]) => r.width && getComputedStyle(b).visibility !== 'hidden' && (r.right > innerWidth + 1 || r.left < -1)).map(([b, r]) => '   off ' + b.className + ' ' + b.getAttribute('aria-label') + ' ' + Math.round(r.left) + '..' + Math.round(r.right)).join('\n')))
  for (const a of c.acts) {
    const list = p.moves.filter((o) => !o.why_not && o.kind === a), m = list.at(-1); if (!m) { console.log('  no', a); continue }
    const at = (t) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i), r = e?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * 0.55 } }, t)
    if (!m.source && !m.targets.length) { const b = page.locator(a === 'send_all' ? '.clk-all' : '.t-end').first(); if (size === 'phone') { await b.dispatchEvent('pointerenter') } else await b.hover(); await wait(700); await shot(`${tag}-${a}`); await page.mouse.move(5, 300); await wait(200); continue }
    const f = m.source ? await at(m.source) : null, t = m.targets.length ? await at(m.targets.at(-1)) : { x: page.viewportSize().width * 0.4, y: page.viewportSize().height * 0.5 }
    if ((m.source && !f) || !t) { console.log('  not there', a, m.id); continue }
    if (!f) { if (size === 'phone') await page.touchscreen.tap(t.x, t.y); else await page.mouse.move(t.x, t.y); await wait(800); await shot(`${tag}-${a}`); continue }
    if (size === 'phone') { await page.touchscreen.tap(f.x, f.y); await wait(450); await page.touchscreen.tap(t.x, t.y); await wait(800); await shot(`${tag}-${a}`); await page.keyboard.press('Escape') }
    else { await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(f.x + (t.x - f.x) * i / 10, f.y + (t.y - f.y) * i / 10); await wait(15) } await wait(850); await shot(`${tag}-${a}`); await page.keyboard.press('Escape'); await page.mouse.move(f.x, f.y); await page.mouse.up() }
    await wait(300)
  }
  for (const x of await problems()) console.log('  !', x)
}
await close()
