// node look.mjs <size> <what,what> [port] : plays through the API to a situation, opens the page there and takes pictures
import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', what = 'first', port = '8251'] = process.argv
const base = `http://127.0.0.1:${port}`
const post = async (path, body) => (await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function until(id, p) { while (p.turn !== 'you' && !p.over) p = { ...(await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}&wait=5`)).json()) }; return p }
const board = (p) => p.steps[p.steps.length - 1]?.board
export async function find(want, { deck = 'warrior', foe = 'goat', seed = 1, tries = 12, level = 'regular', rank } = {}) {
  for (let s = seed; s < seed + tries; s++) {
    let p = await post('/api/table', { game: 'yugioh', level, seed: s, deck, foe_deck: foe }); const id = p.id
    for (let n = 0; n < 160; n++) {
      p = await until(id, p); if (p.over) break
      p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}`)).json()
      const b = board(p), own = p.moves.filter((m) => !m.why_not)
      if (want(b, own, p)) return { id, p, b, own }
      const r = rank ?? ((m) => ({ summon: 0, call: 0, set: 1, play: 2, use: 2, answer: 4, attack: 3, pick: 1, guess: 8, turn: 7, flip: 6, pass: 3.5, end: 6.5 })[m.kind] ?? 5)
      const m = [...own].sort((x, y) => r(x, b) - r(y, b) || (s * 7 + n) % 3 - 1)[0]
      p = await post(`/api/table/${id}/move`, { move: m.id, at: p.last })
    }
  }
  throw new Error('not found')
}
const SIT = {
  strike: { deck: 'warrior', foe: 'goat', want: (b, own) => own.some((m) => m.kind === 'attack' && !m.targets.length) && b.foe.life < 9000, act: async (g) => { const m = g.own.find((o) => o.kind === 'attack' && !o.targets.length); await g.to(m.source, g.size === 'phone' ? [195, 120] : [864, 230], 'aimed', true); await wait(500); await g.shot('after') } },
  stance: { deck: 'goat', foe: 'warrior', want: (b, own) => own.some((m) => m.kind === 'turn') && own.some((m) => m.kind === 'attack'), act: async (g) => { const m = g.own.find((o) => o.kind === 'turn'); await g.tap(m.source); await wait(600); await g.shot('held'); const q = await g.at('[data-place="turn"]'); if (g.size === 'phone') await g.page.touchscreen.tap(q.x, q.y); else await g.page.mouse.click(q.x, q.y); await wait(700); await g.shot('on') } },
  spell: { deck: 'goat', foe: 'warrior', want: (b, own) => own.some((m) => m.kind === 'play' && !m.targets.length && b.you.hand.includes(m.source)) && b.you.monsters.some(Boolean), act: async (g) => { const m = g.own.find((o) => o.kind === 'play' && !o.targets.length && g.b.you.hand.includes(o.source)); await g.tap(m.source); await wait(600); await g.shot('held'); await g.page.keyboard.press('Escape'); await g.to(m.source, g.size === 'phone' ? [195, 480] : [800, 430], 'mid'); await g.to(m.source, null, 'set', false, '[data-place="set"]') } },
  aimspell: { deck: 'goat', foe: 'warrior', want: (b, own) => own.some((m) => m.kind === 'play' && m.targets.length && b.you.hand.includes(m.source) && b.foe.monsters.includes(m.targets[0])), act: async (g) => { const m = g.own.find((o) => o.kind === 'play' && o.targets.length && g.b.you.hand.includes(o.source)); await g.tap(m.source); await wait(600); await g.shot('held') } },
  trap: { deck: 'warrior', foe: 'goat', want: (b, own) => own.some((m) => m.kind === 'set' && b.cards[m.source].kind === 'trap'), act: async (g) => { const m = g.own.find((o) => o.kind === 'set' && g.b.cards[o.source].kind === 'trap'); await g.tap(m.source); await wait(600); await g.shot('held'); if (g.size === 'phone') { await g.page.touchscreen.tap(195, 150); await wait(500); await g.shot('foe-tapped') } } },
  flip: { deck: 'monarch', foe: 'goat', tries: 30, rank: (m, b) => m.kind === 'set' && b.cards[m.source].flips ? -1 : ({ summon: 1, call: 0, set: 1, play: 2, use: 2, answer: 4, attack: 3, pick: 1, guess: 8, turn: 7, flip: 6, pass: 3.5, end: 6.5 })[m.kind] ?? 5, want: (b, own) => own.some((m) => m.kind === 'flip' && b.cards[m.source].sub === 'flip'), act: async (g) => { const m = g.own.find((o) => o.kind === 'flip' && g.b.cards[o.source].sub === 'flip'); await g.tap(m.source); await wait(700); await g.shot('held') } },
  tomato: { deck: 'monarch', foe: 'warrior', tries: 40, want: (b, own) => b.asks?.asked === 'you' && ['Mystic Tomato', 'Masked Dragon'].includes(b.cards[b.asks.card]?.name), act: async (g) => {} },
  askedmore: { deck: 'goat', foe: 'warrior', tries: 30, want: (b, own) => b.moment?.asked === 'you' && b.moment.kind === 'attack' && b.you.can_lose > 0, act: async (g) => { const a = g.own.find((m) => m.kind === 'answer'); await g.tap(a.source); await wait(900); await g.shot('on') } },
  zaloog: { deck: 'warrior', foe: 'goat', tries: 40, rank: (m, b) => (m.kind === 'attack' && b.cards[m.source].name === 'Don Zaloog') ? -2 : m.kind === 'summon' && b.cards[m.source].name === 'Don Zaloog' ? -1 : ({ summon: 1, call: 0, set: 1, play: 2, use: 2, answer: 4, attack: 1.5, pick: 1, guess: 8, turn: 7, flip: 6, pass: 3.5, end: 6.5 })[m.kind] ?? 5, want: (b, own) => b.asks?.asked === 'you' && b.asks.what === 'steal', act: async (g) => {} },
  hands: { deck: 'monarch', foe: 'warrior', want: (b, own) => b.active === 'you' && b.phase === 'main' && b.you.hand.length >= 6, act: async (g) => { const h = g.b.you.hand; for (const id of [h[0], h[h.length - 1]]) { await g.tap(id); await wait(600); await g.shot(id === h[0] ? 'first' : 'last'); await g.page.keyboard.press('Escape'); await wait(300) } } },
  board2: { deck: 'warrior', foe: 'monarch', tries: 40, want: (b, own) => b.asks?.asked === 'you' && own.some((m) => m.kind === 'pick' && m.targets.length && (b.foe.monsters.includes(m.targets[0]) || b.foe.backs.includes(m.targets[0]) || b.you.hand.includes(m.targets[0]))), act: async (g) => { const m = g.own.find((o) => o.kind === 'pick' && o.targets.length); await g.tap(m.targets[0]); await wait(800); await g.shot('marked') } },
  danger: { deck: 'goat', foe: 'dragon', tries: 30, want: (b, own) => b.active === 'you' && b.you.can_lose >= b.you.life, act: async (g) => {} },
  myturn: { deck: 'warrior', foe: 'monarch', want: (b, own) => b.active === 'you' && b.phase === 'main' && b.you.can_lose > 0 && b.foe.can_lose > 0 && own.some((m) => m.kind === 'attack' && m.targets.length), act: async (g) => { const m = g.own.find((o) => o.kind === 'attack' && o.targets.length); await g.drag(m.source, m.targets[0], 'aim') } },
  sheet: { deck: 'dragon', foe: 'warrior', seed: 3, want: (b, own) => b.turn >= 5 && b.foe.backs.some((x) => x && !b.cards[x].up), act: async (g) => { for (const [sel, n] of [['.yg-hidden-hand, .yg-theirs, button[class*=yg-]', 'a']]) { const all = await g.page.locator('.yg button:not(.t-button)').all(); console.log(await Promise.all(all.map(async (b) => [await b.getAttribute('class'), await b.getAttribute('aria-label')].join(':')))); for (const b of all.slice(0, 6)) { const r = await b.boundingBox(); if (!r) continue; await g.page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(700); await g.shot('b' + all.indexOf(b)); await g.page.keyboard.press('Escape'); await g.page.mouse.click(20, 500); await wait(300) } } } },
  read: { deck: 'dragon', foe: 'warrior', seed: 3, want: (b, own) => b.turn >= 3 && b.you.hand.some((id) => b.cards[id].name === 'Blue-Eyes White Dragon'), act: async (g) => { const b = g.b, mine = b.you.hand.find((id) => b.cards[id].name === 'Blue-Eyes White Dragon'); await g.hover(mine); await wait(900); await g.shot('mine'); const f = b.foe.monsters.find(Boolean); if (f) { await g.hover(f); await wait(900); await g.shot('foe') } const back = b.foe.backs.find(Boolean); if (back) { await g.hover(back); await wait(900); await g.shot('back') } const hand = await g.page.locator('.yg-theirs, [class*=theirs]').first().boundingBox().catch(() => null); if (hand) { await g.page.mouse.click(hand.x + hand.width / 2, hand.y + hand.height / 2); await wait(900); await g.shot('unseen') } } },
  full: { deck: 'goat', foe: 'monarch', want: (b, own) => b.you.monsters.filter(Boolean).length >= 4, act: async (g) => { console.log(await g.page.evaluate(() => [...document.querySelectorAll('.t-board .yg-block, .t-board button, .t-board [role=button]')].map((e) => { const r = e.getBoundingClientRect(); return [e.className, e.textContent.slice(0, 12), Math.round(r.left), Math.round(r.right)].join() }).join(' | '))) } },
  reborn: { deck: 'dragon', foe: 'monarch', want: (b, own) => own.some((m) => m.kind === 'play' && b.cards[m.source].name === 'Monster Reborn'), act: async (g) => {
    const m = g.own.find((o) => o.kind === 'play' && g.b.cards[o.source].name === 'Monster Reborn'); console.log(g.b.you.backs.includes(m.source) ? 'set' : 'hand', JSON.stringify(g.own.filter((o) => o.source === m.source).map((o) => [o.placement, o.targets, o.label])))
    const say = async (n) => { await wait(800); await g.shot(n) }
    await say('0')
    if (size === 'desk') { const p = await g.page.locator(`.t-board [data-thing="${m.source}"]`).first().boundingBox(); await g.page.mouse.move(p.x + p.width / 2, p.y + p.height / 3); await g.page.mouse.down(); for (let i = 1; i <= 12; i++) { await g.page.mouse.move(p.x + p.width / 2 + (864 - p.x - p.width / 2) * i / 12, p.y + p.height / 3 + (470 - p.y - p.height / 3) * i / 12); await wait(16) } await say('drag'); await g.page.mouse.up() } else await g.tap(m.source)
    await say('1')
    for (const n of ['2', '3']) { const pick = g.page.locator('.yg-pick').last(); if (!(await pick.count())) break; const r = await pick.boundingBox(); if (size === 'phone') await g.page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); else await g.page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await say(n) }
    const one = g.page.locator('.t-choice-one').last(); console.log('ways', await g.page.locator('.t-choice-one').allInnerTexts())
    if (await one.count()) { if (size === 'desk') { await one.hover(); await say('hover') } else { await one.tap(); await say('4') } }
  } },
  chain2: { deck: 'burn', foe: 'goat', want: (b, own) => b.moment?.asked === 'you' && own.filter((m) => m.kind === 'answer').length >= 3, act: async (g) => {} },
  direct: { deck: 'goat', foe: 'warrior', want: (b, own) => b.moment?.asked === 'you' && b.moment.kind === 'attack' && !b.moment.target, act: async (g) => {} },
  tapsum: { deck: 'monarch', foe: 'dragon', seed: 12, want: (b, own) => own.some((m) => m.kind === 'summon' && !m.targets.length), act: async (g) => { const m = g.own.find((o) => o.kind === 'summon' && !o.targets.length); await g.tap(m.source); await wait(600); await g.shot('held'); const q = await g.page.locator('.yg-pad[data-way=atk]').boundingBox({ timeout: 2000 }).catch(() => null); console.log('pad', q); if (q) { await g.page.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await wait(700); await g.shot('aim'); await g.page.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await wait(900); await g.shot('done') } } },
  first: { want: () => true, act: async (g) => {} },
  asked: { deck: 'goat', foe: 'warrior', want: (b, own) => b.moment?.asked === 'you' && b.moment.kind === 'attack' && own.filter((m) => m.kind === 'answer').length >= 2 && b.you.monsters.filter(Boolean).length > 0, act: async (g) => { const a = g.own.find((m) => m.kind === 'answer'); await g.hover(a.source); await wait(700); await g.shot('hover') } },
  attack: { want: (b, own) => own.filter((m) => m.kind === 'attack' && m.targets.length).length >= 2 && b.foe.monsters.filter(Boolean).length >= 2 && b.you.monsters.filter(Boolean).length >= 2, act: async (g) => {
    const all = g.own.filter((m) => m.kind === 'attack' && m.targets.length)
    for (const m of [all[0], all[all.length - 1]]) { await g.drag(m.source, m.targets[0], `aim${all.indexOf(m)}`) } } },
  guess: { deck: 'warrior', foe: 'burn', want: (b, own) => own.some((m) => m.kind === 'guess'), act: async (g) => { const m = g.own.find((o) => o.kind === 'guess'); await g.tap(m.source); await wait(500); await g.shot('open') } },
  summon: { want: (b, own) => b.turn >= 3 && own.some((m) => m.kind === 'summon') && own.some((m) => m.kind === 'set' && b.cards[m.source].kind === 'monster') && b.you.monsters.filter(Boolean).length >= 1, act: async (g) => { const m = g.own.find((o) => o.kind === 'summon' && !o.targets.length) ?? g.own.find((o) => o.kind === 'summon'); await g.carry(m.source, 'atk') } },
  grave: { deck: 'goat', foe: 'warrior', want: (b, own) => own.some((m) => m.kind === 'play' && m.targets.some((t) => b.you.grave.includes(t) || b.foe.grave.includes(t))), act: async (g) => { const m = g.own.find((o) => o.kind === 'play' && o.targets.some((t) => g.b.you.grave.includes(t) || g.b.foe.grave.includes(t))); await g.tap(m.source); await wait(500); await g.shot('open') } },
  pick: { deck: 'warrior', foe: 'monarch', want: (b) => b.asks?.asked === 'you', act: async (g) => { const m = g.own.find((o) => o.kind === 'pick' && o.targets.length); if (g.size === 'phone') await g.tap(m.targets[0]); await wait(800); await g.shot('marked') } },
  chain: { deck: 'goat', foe: 'monarch', want: (b, own) => b.moment?.asked === 'you' && b.chain.length > 0, act: async (g) => {} },
  late: { want: (b) => b.turn >= 9 && b.you.monsters.filter(Boolean).length >= 3, act: async (g) => {} },
}
if (process.argv[1].endsWith('look.mjs')) {
  const { page, shot, problems, close } = await open({ size, delay: 30 })
  await page.goto(`${base}/draft/yugioh`)
  await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["yugioh"]') })
  for (const name of what.split(',')) {
    if (name === 'door') { await wait(1500); await shot(`${size}-door`); console.log(await problems()); continue }
    if (name.startsWith('end')) {
      let p = await post('/api/table', { game: 'yugioh', level: 'regular', seed: Number(name.slice(3)) || 11, deck: 'warrior', foe_deck: 'goat' }); const id = p.id
      const r = (m) => ({ summon: 0, call: 0, set: 1, play: 2, use: 2, answer: 1, attack: 3, pick: 1, guess: 4, turn: 7, flip: 6, pass: 3.5, end: 6.5 })[m.kind] ?? 5
      for (let n = 0; n < 400 && !p.over; n++) { p = await until(id, p); if (p.over) break; p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}`)).json(); const own = p.moves.filter((m) => !m.why_not); if (!own.length) break; const m = own.sort((x, y) => r(x) - r(y))[0]; p = await post(`/api/table/${id}/move`, { move: m.id, at: p.last }) }
      await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-over', { timeout: 30000 }).catch(() => {}); await wait(1800); await shot(`${size}-${name}`)
      const b = await page.locator('.yg-story svg').boundingBox().catch(() => null); if (b) { await page.mouse.move(b.x + b.width * .45, b.y + b.height / 2); await wait(400); await shot(`${size}-${name}-near`); if (size === 'desk') { await page.locator('.yg-story-blows button').last().click(); await wait(1500); await shot(`${size}-${name}-back`) } }
      console.log(name, id, await problems()); continue
    }
    if (name === 'intro') { const p = await post('/api/table', { game: 'yugioh', level: 'regular', seed: 3 }); await page.evaluate(() => localStorage.removeItem('hyperdraft:table:intro')); await page.goto(`${base}/play/${p.id}`); await wait(2500); await shot(`${size}-intro1`); await wait(1600); await shot(`${size}-intro1b`); await page.click('.t-intro .t-main'); await wait(1600); await shot(`${size}-intro2`); await wait(1500); await shot(`${size}-intro2b`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["yugioh"]') }); console.log(await problems()); continue }
    const s = SIT[name]; let g; try { g = await find(s.want, s) } catch (e) { console.log(name, String(e)); continue }
    await page.goto(`${base}/play/${g.id}`); await page.waitForSelector('.yg-court', { timeout: 20000 }); await wait(1800)
    await shot(`${size}-${name}`)
    const at = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
    const th = (id) => at(`.t-board [data-thing="${id}"]:not([data-ghost])`)
    const glide = async (a, b) => { for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(16) } }
    const tap = async (id) => { const p = await th(id); if (size === 'phone') await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
    try {
      await s.act?.({ ...g, page, tap, size, at, to: async (a, xy, n, drop, sel) => { const p = await th(a); await page.mouse.move(p.x, p.y); await page.mouse.down(); const way = xy ? { x: xy[0], y: xy[1] } : { x: p.x, y: p.y - 200 }; await glide(p, way); if (sel) { await wait(200); await glide(way, await at(sel)) } await wait(900); await shot(`${size}-${name}-${n}`); if (!drop) await page.keyboard.press('Escape'); await page.mouse.up(); await wait(400) }, shot: (n) => shot(`${size}-${name}-${n}`), hover: async (id) => { const p = await th(id); await page.mouse.move(p.x, p.y) },
        drag: async (a, b, n) => { const p = await th(a), q = await th(b); await page.mouse.move(p.x, p.y); await page.mouse.down(); await glide(p, q); await wait(900); await shot(`${size}-${name}-${n}`); await glide(q, { x: size === 'phone' ? 190 : 860, y: size === 'phone' ? 800 : 920 }); await page.keyboard.press('Escape'); await page.mouse.up(); await wait(400) },
        carry: async (a, place) => { const p = await th(a); await page.mouse.move(p.x, p.y); await page.mouse.down(); await glide(p, { x: size === 'phone' ? 190 : 860, y: size === 'phone' ? 700 : 740 }); await wait(500); await shot(`${size}-${name}-held`); const q = await at(`.yg-pad[data-way=${place}]`); await glide({ x: 860, y: 740 }, q); await wait(900); await shot(`${size}-${name}-over`); await page.keyboard.press('Escape'); await page.mouse.up(); await wait(300) } })
    } catch (e) { console.log(name, String(e).slice(0, 300)) }
    console.log(name, g.id, await problems())
  }
  await close()
}
