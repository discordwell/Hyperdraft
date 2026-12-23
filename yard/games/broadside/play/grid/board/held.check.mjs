#!/usr/bin/env node
// Faults a reader proved on 23 December, each done again by hand on the built page: node grid/board/held.check.mjs [page.html [part of a name]]. Exits 1 and names those that are back. About half a minute.
import { createRequire } from 'node:module'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cell } from '../shadow/core.mjs'
import { shipIn } from '../shadow/ships.mjs'

const here = dirname(fileURLToPath(import.meta.url)), file = resolve(process.argv[2] ?? join(here, '../shadow/index.html')), cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

/** In the page: a road that sails into a fight with its next key, and that fight one End away from won. */
const helpers = () => {
  window.quay = () => { const R = window.table.road.rules; let n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
    for (let seed = 1; seed < 60; seed++) { let s = R.start(seed, 'hard'); for (let i = 0; i < 400 && !s.end; i++) { const k = R.legal(s); if (k.some((q) => q.key === 'sail')) { const t = R.step(s, 'sail').state; if (t.place === 'fight' && t.fight.over === null) return s } s = R.step(s, k[Math.floor(die() * k.length)].key).state } } throw new Error('no road comes to a fight') }
  window.fought = (over) => { const R = window.table.road.rules, s = R.step(window.quay(), 'sail').state; return { ...s, fight: { ...s.fight, foes: [], late: [], due: [], torps: [], over } } }
}
const lies = (page) => page.evaluate(() => ({ menu: !document.querySelector('.tb-panel').hidden, text: document.querySelector('.tb-panel').innerText.slice(0, 60), road: !!document.querySelector('.road') && !document.querySelector('.road').hidden }))

/** A match in which the next End turn takes four off him: his bare stern has Bombers behind it. */
const [{ board, lessons }, duel] = await Promise.all([import('../shadow/lessons.mjs'), import('../shadow/rules.mjs')]), struck = duel.step({ ...structuredClone(lessons[5].state) }, 'send:s1:him:stern').state, all = lessons.map((l) => l.state).find((s) => s.him && s.ships.length)

/** Four fights a few turns old, with as many of hers out as there can be: a full board, and "×2" beside some of them. */
const full = [['road.vanguard', 2, 5], ['road.launchers', 2, 5], ['match.boarder', 1, 5], ['match.ambush', 2, 4]].map(([id, seed, turns]) => { let s = duel.start(seed, id, 'hard', { deck: ['corvette', 'fighters', 'corvette', 'bombers', 'tug', 'frigate', 'fighters', 'corvette', 'drones'], parts: [] })
  for (let turn = 1; turn <= turns; turn++) { if (duel.see(s).waits) s = duel.step(s, 'his:').state; for (let i = 0; i < 3; i++) { const k = duel.legal(s).find((q) => /^card:.*:\d$/.test(q.key)); if (k) s = duel.step(s, k.key).state } for (const q of duel.see(s).ships) { const k = `send:${q.id}:${q.foes[0]}`; if (turn < turns && duel.legal(s).some((o) => o.key === k)) s = duel.step(s, k).state } if (turn < turns) s = duel.step(s, 'end').state } return s })

const stands = (page) => page.waitForFunction(() => window.table.scene.still && !window.table.busy && !document.querySelector('.tb.enters') && ![...document.querySelectorAll('.tb-hand .card')].some((c) => c.style.visibility || c.getAnimations().length), null, { polling: 100 })
/** drag(from, to): what is there is taken up, carried and let go, and it gives the words that stood on it before it was. */
const holds = async (page) => ({ drag: async (from, to) => { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 }); await page.mouse.move(...to, { steps: 4 }); await page.waitForTimeout(80); const why = await page.evaluate(() => document.querySelector('.tb-ghost').dataset.why ?? ''); await page.mouse.up(); await page.waitForTimeout(120); return why } })

const CASES = {
  // (The sound hand, 23 December: he answers while the turn still plays, and his answer was thrown away before the picture asked for it. All day his orders were given and never seen: his ships stood where they had not been, his claw hung on her.)
  // (A film of 23 December: with the left button down the page gets no mousedown of the right one.)
  'the right button puts down a card that is carried, and nothing is laid when the left one is let go': async (page) => {
    await page.evaluate((s) => window.table.begin(s), duel.start(3, 'match.boarder', 'hard')); await page.waitForFunction(() => window.table.scene.still && document.querySelector('.tb-hand .card') && !document.querySelector('.tb.enters, .tb.playing') && window.table.keys().includes('end') /* he has thought */); await page.waitForTimeout(1200)
    const n = () => page.evaluate(() => window.table.seen.hand.length), had = await n(), at = await page.evaluate(() => { const r = document.querySelector('.tb-hand .card:not(.fixed):not(.off)').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })
    await page.mouse.move(...at); await page.mouse.down(); await page.mouse.move(at[0] + 40, at[1] - 120, { steps: 4 }); await page.mouse.move(500, 220, { steps: 4 }); const carried = await page.evaluate(() => window.table.carries ?? !!document.querySelector('.card.away'))
    await page.mouse.down({ button: 'right' }); await page.waitForTimeout(60); const still = await page.evaluate(() => window.table.carries ?? !!document.querySelector('.card.away')); await page.mouse.up({ button: 'right' }); await page.mouse.up(); await page.waitForTimeout(400)
    return !carried ? 'no card was carried' : still ? 'it is still carried' : (await n()) === had || 'a card was laid'
  },
  'what he orders is played after the turn, also when he has answered before it is over': async (page) => {
    const s = duel.start(3, 'match.boarder', 'hard'), all = await page.evaluate(async (s) => {
      const t = window.table, sc = t.scene, w = (ms) => new Promise((go) => setTimeout(go, ms)), run = sc.run, root = document.querySelector('.tb'), all = []; t.begin(s); let plays = []; const free = async () => { for (let k = 0; k < 250 && (root.classList.contains('playing') || root.classList.contains('enters') || !t.keys().includes('end')); k++) await w(100); await w(400) }; await w(1200); await free()
      sc.run = (acts, ...a) => { plays.push(acts.length); return run(acts, ...a) }
      try { for (let i = 0; i < 2; i++) { plays = []; document.querySelector('[data-do=end], .tb-end').click(); await w(150); await free(); all.push(plays) } } finally { sc.run = run }
      return all }, s)
    return all.every((p) => p.length === 2 && p[1] > 0) || `after End turn the picture played ${JSON.stringify(all)}: first the turn, then what he orders`
  },
  // (A stranger on the desk, 23 December, letter 41 of the lead: Bombers let go right on his engines went to his starboard side, a Spread let go near her nose to the port bow bay, and Fighters let go on a Gunship farther off than they go said nothing.) Points of a great ship: so many spaces ahead of its middle, so many to starboard, at the height of its deck
  'what is let go on his last third goes to his stern, and what cannot get there says why and stays': async (page) => {
    await page.setViewportSize({ width: 1280, height: 720 }); const at = await holds(page); for (const [to, want] of [[[-3.4, 0], 'stern'], [[-2.4, -1], 'stern'], [[-2.4, 1], 'stern'], [[0, 1], 4], [[0, -1], null], [[2.5, 0], null]]) {
      await page.evaluate((s) => window.table.begin(s), lessons[5].state); await stands(page); const [from, end] = await page.evaluate(([to]) => { const { scene: sc, seen: V } = window.table, [a, b] = V.him.facing; return [sc.px(sc.flat(V.ships[0].cell)), sc.px(sc.flat([V.him.at[0] + a * to[0] - b * to[1], V.him.at[1] + b * to[0] + a * to[1]]), sc.UP)] }, [to])
      const why = await at.drag(from, end), went = await page.evaluate(() => window.table.state.ships[0]), said = await page.evaluate(() => document.querySelector('.tag.whynot')?.innerText ?? ''); if ((went.on === 'him' ? went.at : null) !== want) return `let go at ${to}: ${went.on} ${went.at}, and not ${want}`
      if (want === null && (went.sent || !/^Out of reach: goes 4$|^way blocked$/.test(why) || said !== why)) return `let go at ${to}: it said "${why}" and then "${said}"${went.sent ? ', and it went' : ''}`; if (want !== null && why) return `let go at ${to}: "${why}"`
    } return true
  },
  'a torpedo let go at her nose goes into the tube in it, and on a bow bay into that bay': async (page) => {
    await page.setViewportSize({ width: 1280, height: 720 }); const at = await holds(page), s = { ...duel.step(duel.start(1, 'match.first', 'hard'), 'his:').state, orders: 3, bays: Array(6).fill(null), hand: [{ uid: '1.1', id: 'spread' }] }
    for (const [to, want] of [[[3.2, 0], 'bow'], [[4, -1.2], 'bow'], [[4, 1.2], 'bow'], [[2, -1], '0'], [[2, 1], '3']]) {
      await page.evaluate((s) => window.table.begin(s), s); await stands(page); const [from, end] = await page.evaluate(([to]) => { const { scene: sc, seen: V } = window.table, [a, b] = V.me.facing, r = document.querySelector('.tb-hand .card').getBoundingClientRect(); return [[r.x + r.width / 2, r.y + r.height / 2], sc.px(sc.flat([V.me.at[0] + a * to[0] - b * to[1], V.me.at[1] + b * to[0] + a * to[1]]), sc.UP)] }, [to])
      await at.drag(from, end); const lies = await page.evaluate(() => { const { bays, tube } = window.table.state; return tube ? 'bow' : String(bays.findIndex(Boolean)) }); if (lies !== want) return `let go at ${to}: in ${lies}, and not in ${want}`
    } return true
  },
  // (The same stranger: in the lesson the torpedo was laid by the mark of where the Chaser goes, and she had gone two on. Its way ran through the Chaser and looked like any other.)
  'a torpedo that is carried over a bay marks whom it will hit, and the way of one that hits nobody has no point at its end': async (page) => {
    await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate((s) => window.table.begin(s), lessons[2].state); await stands(page)
    const over = async (bay) => { const [from, to] = await page.evaluate((bay) => { const { scene: sc, seen: V } = window.table, r = document.querySelector('.tb-hand .card').getBoundingClientRect(), c = V.me.bays[bay].cells, at = c.map((q) => sc.px(sc.flat(q), sc.UP)); return [[r.x + r.width / 2, r.y + r.height / 2], [0, 1].map((i) => at.reduce((n, p) => n + p[i], 0) / at.length)] }, bay)
      await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(from[0], from[1] - 80, { steps: 3 }); await page.mouse.move(...to, { steps: 4 }); await page.waitForTimeout(400)
      const told = await page.evaluate(() => { const t = window.table, { low, flat, S } = t.scene, line = low.line, tip = low.tip, f = t.seen.foes[0], [x, z] = flat(f.at), near = ([a, b], far) => Math.hypot(a - x, b - z) < S * far; let ring = 0, points = 0
        low.line = function (pts, w, ...a) { if (w >= 3 && pts.every((p) => near(p, 0.9)) && pts.length > 1) ring++; return line.call(this, pts, w, ...a) }; low.tip = function (at, ...a) { if (Math.abs(flat(t.seen.me.at)[1] - at[1]) > 2 * S && a[1] === 17 && a[2] !== undefined && !near(at, 0.9)) points++; return tip.call(this, at, ...a) }
        try { t.draw() } finally { low.line = line; low.tip = tip } return { ring, points, says: document.querySelector('.tag.runs')?.textContent ?? '' } }); await page.mouse.move(...from); await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(300); return told }
    const misses = await over(4), hits = await over(5); return misses.ring || misses.says || misses.points ? `out of the middle bay it hits nobody, and the page shows ${JSON.stringify(misses)}` : (hits.ring > 0 && hits.points > 0 && /4/.test(hits.says)) || `out of the stern bay it hits the Chaser, and the page shows ${JSON.stringify(hits)}`
  },
  // (The same stranger: a gun lay in a bay that is shot at, the list said "Gun hit", End turn stopped warning, and the tag at her hull still said "next −2".)
  'what comes at her is one forecast: the numbers at her hull add up to what the list and End turn say, and a gun that takes it for her has its name there': async (page) => {
    let s = null; for (let seed = 1; seed < 9 && !s; seed++) { const at = duel.start(seed, 'road.picket', 'hard'); for (const k of duel.legal(at)) if (/^card:.*:\d$/.test(k.key)) { const t = duel.step(at, k.key).state, [now, next] = duel.losses(t, 2); if (!s && !now.n && next?.n && next.sides.some((q) => q.out.length && !q.n)) s = t } }
    await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate((s) => window.table.begin(s), s); await stands(page); await page.waitForTimeout(200); const { n } = duel.losses(s, 2)[1]
    const { tags, end, list } = await page.evaluate(() => ({ tags: [...document.querySelectorAll('.tag.soon')].map((e) => e.textContent), end: document.querySelector('.tb-end').innerText, list: document.querySelector('.tb-left').innerText })), sum = (l) => l.reduce((k, t) => k + Number(t.match(/−(\d+)/)?.[1] ?? 0), 0)
    return sum(tags) !== n || !tags.some((t) => /lost/.test(t)) ? `the hull loses ${n}, and at her hull stands ${tags.join(' and ')}` : !end.includes(`next turn −${n}`) || !/lost/.test(list) ? `End turn says "${end}", the list "${list}"` : true
  },
  // (The same stranger wanted either of two flights whose pictures lay over each other, and every grab took the same one.)
  'of two flights whose pictures touch a second grab at the same spot takes the other one, and a grab on one of them always that one': async (page) => {
    await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate((s) => window.table.begin(s), board([['gunboat', 13, 3, 2]], { ships: [['fighters', 11, 10], ['bombers', 12, 10]] })); await stands(page)
    const [a, b, free] = await page.evaluate(() => { const { scene: sc, seen: V } = window.table; return [...V.ships.map((q) => q.cell), [8, 12]].map((c) => sc.px(sc.flat(c))) }), grab = async (at) => { await page.mouse.move(...at); await page.mouse.down(); await page.mouse.move(...free, { steps: 3 }); const held = await page.evaluate(() => window.table.held); await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(80); return held }
    const mid = [0, 1].map((i) => a[i] * 0.6 + b[i] * 0.4), [one, two] = await page.evaluate(() => window.table.seen.ships.map((q) => q.id)), took = []; for (const at of [mid, mid, mid, a, a, b, b]) took.push(await grab(at)); const [x, y, z, ...own] = took
    return x && y && x !== y && z === x && String(own) === `${[one, one, two, two]}` || `it took ${took}`
  },
  'a flight carried over a foe it cannot reach says so and how far it goes, and let go there it stays with a No': async (page) => {
    await page.setViewportSize({ width: 1280, height: 720 }); const at = await holds(page); await page.evaluate((s) => { window.table.begin(s); const v = window.table.scene, was = v.sound; window.nos = 0; v.sound = (...a) => { if (a[0] === 'dead') window.nos++; return was.apply(v, a) } }, board([['gunboat', 13, 3, 2]], { ships: [['fighters', 3, 10]] })); await stands(page)
    const [from, ...ends] = await page.evaluate(() => { const { scene: sc, seen: V } = window.table, f = V.foes[0]; return [V.ships[0].cell, f.at, ...f.cells].map((c) => sc.px(sc.flat(c))) }), was = await page.evaluate(() => window.table.state.ships[0])
    for (const end of ends) { const why = await at.drag(from, end), [now, said, nos] = await page.evaluate(() => [window.table.state.ships[0], document.querySelector('.tag.whynot')?.innerText ?? '', window.nos]); if (why !== 'Out of reach: goes 6' || said !== why) return `it said "${why}" and then "${said}"`; if (now.x !== was.x || now.y !== was.y || now.sent) return 'it went'; if (!nos) return 'no No was heard'; await page.evaluate(() => { window.nos = 0 }) } return true
  },
  // (The sound hand, 23 December: 3.8 s after he began to break five lifts were called up, for a turn that never comes.)
  'when a match is over no lift is called up any more': async (page) => {
    const { hand } = duel.start(1, 'match.first') /* what was not laid went down with the turn */
    await page.evaluate(([s, hand]) => window.table.begin({ ...s, hand, him: { ...s.him, lights: 1 } }), [struck, hand]); await page.waitForFunction(() => !window.table.busy && !document.querySelector('.tb.enters') && ![...document.querySelectorAll('.tb-hand .card')].some((c) => c.style.visibility || c.getAnimations().length), null, { polling: 100 })
    await page.evaluate(() => { const v = window.table.scene.voice; window.rose = []; const was = v.rises; v.rises = (...a) => { window.rose.push(1); return was.apply(v, a) }; void window.table.press('end', true) }); await page.waitForFunction(() => !document.querySelector('.tb-panel').hidden, null, { timeout: 150000 }); await page.waitForTimeout(700)
    const [over, rose, cards] = await page.evaluate(() => [window.table.state.over, window.rose, document.querySelectorAll('.tb-hand .card').length]); return over !== 'won' ? `it is ${over}` : rose.length || cards ? `${rose.length} calls and ${cards} cards after the end` : true
  },
  // (A stranger, 23 December: the orders were found late, in the corner under the first card. The lead: "the second thing one sees in her deck", "never under a card".)
  'what she has to give stands at the first card, on no card, on no button and whole on the screen': async (page) => {
    const HANDS = [['gun'], ['fighters', 'torpedo2', 'gun', 'corvette', 'grapple'], ['guard2', 'slow2', 'hold', 'frigate2', 'mine', 'boat2'], ['fighters', 'torpedo', 'ahead', 'gun', 'corvette2', 'mine', 'hold', 'frigate']], s = { ...duel.start(3, 'match.first', 'hard'), turn: 2 }
    for (const [width, height] of [[1728, 934], [1366, 768], [844, 390], [844, 340], [667, 375]]) { const touch = width < 1000, p = await browser.newPage({ viewport: { width, height }, ...(touch && { hasTouch: true, isMobile: true }) }); p.setDefaultTimeout(150000); await p.goto(`file://${file}?ship=block#fight`); await p.waitForFunction(() => window.table?.state)
      for (const ids of HANDS) { const bad = await p.evaluate(async (s) => { window.table.begin(s); for (let k = 0, still = 0; k < 200 && still < 4; k++) { await new Promise((go) => setTimeout(go, 100)); still = [...document.querySelectorAll('.tb-hand .card, .tb-hand .slot')].some((e) => e.getAnimations().length) || !window.table.keys().length ? 0 : still + 1 } const r = document.querySelector('.crew').getBoundingClientRect(), all = (q) => [...document.querySelectorAll(q)].map((e) => [e, e.getBoundingClientRect()]), on = ([, q]) => q.width && q.x < r.right - 1 && q.right > r.x + 1 && q.y < r.bottom - 1 && q.bottom > r.y + 1
          const hit = all('.tb-hand .card, .tb-hand .thing, .tb-left button, .tb-right button, .tb-first').find(on), [, one] = all('.tb-hand .card')[0]; return hit ? `they lie on ${hit[0].className || hit[0].textContent}` : r.x < 0 || r.bottom > innerHeight || r.right > innerWidth ? 'they are not whole on the screen' : Math.max(one.x - r.right, r.x - one.right, one.y - r.bottom) > 100 ? 'they stand far from the first card' : null }, { ...s, hand: ids.map((id, i) => ({ uid: `9.${i}`, id })) }); if (bad) return `${width}x${height}, ${ids.length} cards: ${bad}` }
      await p.close() }
    return true
  },
  // (The lead, 23 December: "The turn is no longer than it was." Her lifts waited until his orders were played and the picture had moved over: a second and more.)
  'while he gives his orders a card can be taken and laid, his orders lie open on the board, and hers plays after them': async (page) => {
    const got = await page.evaluate(async (s) => {
      const t = window.table, sc = t.scene, w = (ms) => new Promise((go) => setTimeout(go, ms)), run = sc.run, root = document.querySelector('.tb'), runs = [], canvas = document.querySelector('canvas'), until = async (ok) => { for (let k = 0; k < 600 && !ok(); k++) await w(25); return ok() }; t.begin(s); await w(1200); await until(() => !root.classList.contains('enters') && sc.still && t.keys().includes('end'))
      sc.run = async (acts, ...a) => { const r = { ids: acts.map((q) => q.piece?.id ?? q.id).filter(Boolean), done: false }; runs.push(r); await run(acts, ...a); r.done = true }
      try {
        for (let k = 0; k < 6 && !(runs[1]?.ids.length > 2); k++) { await until(() => !t.busy && !t.begins && t.keys().includes('end')); runs.length = 0; void t.press('end'); await until(() => runs.length > 1 || !t.busy) } if (!(runs[1]?.ids.length > 2)) return 'he never gave three orders'
        const card = () => [...document.querySelectorAll('.tb-hand .card[data-uid]:not(.goes):not(.off)')].find((e) => e.getBoundingClientRect().top < innerHeight - 20); if (!await until(() => card() || runs[1].done) || runs[1].done) return 'no card is up before his orders are played'
        const e = card(), r = e.getBoundingClientRect(), at = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: r.x + r.width / 2, clientY: r.y + 12 }; e.dispatchEvent(new PointerEvent('pointerdown', at)); root.dispatchEvent(new PointerEvent('pointermove', { ...at, clientY: at.clientY - 90 })); if (t.held !== e.dataset.uid) return 'the card is not taken'
        const key = t.keys().find((k) => k.startsWith(`card:${e.dataset.uid}:`)); if (!key) return `${e.dataset.uid} goes nowhere`; dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); if (runs[1].done) return 'his orders were over before she could lay it'
        void t.press(key); if (runs.length > 2) return 'hers cut his short'; if (!await until(() => runs[1].done)) return 'his orders never end'
        const hid = runs[1].ids.map((id) => ({ id, at: sc.where(id) })).filter((q) => q.at).map((q) => ({ ...q, px: sc.px(q.at) })).filter(({ px: [x, y] }) => { const on = document.elementFromPoint(x, y); return on !== canvas && !on?.closest('.tag') }); if (hid.length) return `what he ordered lies under something: ${JSON.stringify(hid)}`
        return await until(() => runs.length > 2 && runs[2].done) || 'what she laid was never played'
      } finally { sc.run = run } }, duel.start(1, 'match.carrier', 'hard') /* he sends out three and more */)
    return got
  },
  // (The list of 23 December, 2: a Gunship's body did not answer the pointer, the Grapple was refused inside the green, a press meant for a lit space hit the "×2" over it. A net of points over all three.)
  ...Object.fromEntries([false, true].map((phone) => [`${phone ? 'a finger' : 'the mouse'}: any point of a ship is that ship, any point of a lit space takes what is held, and no label stands before either`, async (page) => {
    if (phone) { await page.close(); page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000) /* the machine may be busy with other things: how long that takes is no question here */; await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 150000 }) }
    let n = 0, m = 0; for (const [i, s] of full.entries()) { const r = await page.evaluate(async ({ s, kind }) => {
      const t = window.table, sc = t.scene, w = (ms) => new Promise((go) => setTimeout(go, ms)), canvas = document.querySelector('canvas'), shut = (e) => !e || !e.closest('.tag') && e !== canvas /* a button, a card, a bar: no place of the board */, send = (type, x, y) => canvas.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: kind }))
      t.begin(s); await w(300); for (let k = 0; k < 60 && !sc.still; k++) await w(100); let n = 0, m = 0; const wrong = []
      for (let y = 4; y < innerHeight; y += 7) for (let x = 4; x < innerWidth; x += 7) { const id = sc.bodyUnder(x, y)?.id; if (!id || id === 'me' || shut(document.elementFromPoint(x, y))) continue; m++; const got = t.whoAt(x, y); if (got !== id) wrong.push(`${id} at ${x}, ${y} is taken for ${got}`) }
      for (const q of t.seen.ships.filter((q) => q.mine && !q.sent && q.bay == null && q.cells.length)) {
        const [x, y] = sc.px(sc.flat(q.cell), 0); send('pointerdown', x, y); send('pointerup', x, y); await w(50); if (t.held !== q.id) { dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(20); continue } // another one lies under the same press
        for (const p of t.spots()) for (const c of p.cells) for (const u of [-0.4, 0, 0.4]) for (const v of [-0.4, 0, 0.4]) { const up = p.own || p.him != null, [x, y] = sc.px(sc.flat([c[0] + u, c[1] + v]), up ? sc.UP : 0), on = document.elementFromPoint(x, y); if (shut(on)) continue; const over = sc.bodyUnder(x, y)?.id, theirs = p.own ? 'me' : p.him != null ? 'him' : p.who?.id; if (over && over !== theirs) continue /* somebody is drawn over it there */
          n++; if (on !== canvas) wrong.push(`the label "${on.closest('.tag')?.innerText}" takes it from ${p.key}`); const got = t.under(x, y); const at = got?.cells && sc.cellUnder(x, y, got.own || got.him != null ? sc.UP : 0); if (got?.key !== p.key && !(at && got.cells.some((d) => Math.abs(d[0] - at[0]) <= 0.51 && Math.abs(d[1] - at[1]) <= 0.51)) /* two lit places share this point: those of a ship of several spaces, or a bay that stands over a space */) wrong.push(`${p.key}, ${u} and ${v} from its middle, gives ${got?.key ?? got?.why}`) }
        dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(20) } return { n, m, wrong } }, { s, kind: phone ? 'touch' : 'mouse' }); if (r.wrong.length) return `board ${i + 1}: ${r.wrong.length} of ${r.n + r.m} points: ${r.wrong.slice(0, 5).join('; ')}`; n += r.n; m += r.m }
    if (phone) await page.close(); return n > 300 && m > 60 || `only ${n} points of lit spaces and ${m} of ships were tried`
  }])),
  'a great ship that broke lies broken beside the last page, and so does one whose turn was skipped': async (page) => { // (it was whole again there, 2026-12-23)
    for (const skip of [false, true]) { await page.evaluate((s) => window.table.begin({ ...s, him: { ...s.him, lights: 1 } }), struck); await page.waitForFunction(() => !window.table.busy); await page.evaluate((skip) => { void window.table.press('end', true); if (skip) for (const ms of [300, 900]) setTimeout(() => window.table.skip(), ms) }, skip)
      await page.waitForFunction(() => !document.querySelector('.tb-panel').hidden, null, { timeout: 150000 }); if (!await page.evaluate(() => window.table.scene.broken('him'))) return skip ? 'after a skip he is whole' : 'he is whole' }
    return true
  },
  'both bars say the hull that is left, whether a turn is seen, skipped, taken back or opened again': async (page) => { // (a stranger, 2026-12-23: "0" at his name and 1 in his box)
    const bars = () => page.evaluate(() => { const v = window.table.seen, n = (q) => Number(document.querySelector(q).textContent); return n('.tb-him b') === v.him.hull && n('.tb-hull b') === v.me.hull ? null : `${n('.tb-him b')} of ${v.him.hull}, ${n('.tb-hull b')} of ${v.me.hull}` }), quiet = () => page.waitForFunction(() => !window.table.busy, null, { timeout: 40000 })
    const had = struck.him.lights
    for (const ms of [null, 0, 900, 1800]) { await page.evaluate((s) => window.table.begin(s), struck); await quiet(); await page.evaluate((ms) => { void window.table.press('end', true); if (ms !== null) setTimeout(() => window.table.skip(), ms) }, ms); await page.waitForTimeout(200); await quiet(); for (const wait of [0, 900]) { await page.waitForTimeout(wait); const bad = await bars(); if (bad) return `${ms === null ? 'seen' : `skipped after ${ms} ms`}: ${bad}` } if (await page.evaluate(() => window.table.seen.him.hull) >= had) return 'nothing hit him' }
    await page.evaluate(() => { const t = window.table, k = t.keys().find((q) => /^(card|send|wheel)/.test(q)); if (k) t.press(k); t.undo() }); await page.waitForTimeout(300); const bad = await bars(); if (bad) return `taken back: ${bad}`
    await page.evaluate(() => { const s = window.table.state, r = window.table.road, q = r.rules.step(window.quay(), 'sail').state; r.state = { ...q, fight: s, match: null } }); await page.waitForTimeout(300); await quiet(); await page.reload(); await page.waitForFunction(() => window.table?.state && document.querySelector('.tb-him b')); await quiet(); const again = await bars(); return !again || `opened again: ${again}`
  },
  'what the wall in his hull is for stands under it in the first match, and after that under a hand; one who stays has no wall': async (page) => { // (a stranger, 2026-12-23, could not guess the white line)
    const says = () => page.evaluate(() => { const q = document.querySelector('.tb-him .half q'); return q && getComputedStyle(q).opacity === '1' ? q.textContent : null }), stands = async (s) => { await page.evaluate((s) => window.table.begin(s), s); await page.waitForFunction(() => !window.table.busy); await page.waitForTimeout(200) }, first = duel.start(3, 'match.boarder', 'hard')
    await page.mouse.move(5, 400); await stands(first); const { of, half } = await page.evaluate(() => { const v = window.table.seen; return { of: v.turn + v.left - 1, half: Math.floor(v.him.hullMax / 2) } }), said = await says(); if (!said?.includes(`turn ${of} `)) return `in the first match it says ${said}`
    const kept = await page.evaluate(() => document.querySelectorAll('.tb-him i.kept').length); if (kept !== half) return `${kept} rooms lie behind the wall, and ${half} are the rule`
    await stands(struck); await page.evaluate(() => window.table.begin({ ...window.table.state, him: { ...window.table.state.him, lights: 1 } })); await page.evaluate(() => { void window.table.press('end', true); setTimeout(() => window.table.skip(), 300) }); await page.waitForFunction(() => !document.querySelector('.tb-panel').hidden, null, { timeout: 150000 })
    await stands(first); if (await says()) return 'it stands there in the second match too'; await page.hover('.tb-him'); await page.waitForTimeout(200); if (await says() !== said) return 'under a hand it says nothing'
    await page.mouse.move(5, 400); await stands(duel.start(3, 'match.carrier', 'hard')); return !await page.locator('.tb-him .half, .tb-him .kept').count() || 'one who stays has a wall'
  },
  'the bar stays where it is, whatever is brought into view': async () => { // (23 December: a walk by touch found no Menu; the page lay 22 px too high, for the lifts of her hand reach below the glass)
    for (const size of [{ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, { viewport: { width: 1728, height: 934 } }]) {
      const page = await browser.newPage(size); page.setDefaultTimeout(150000); await page.goto(`file://${file}#fight`); await page.waitForFunction(() => window.table?.state); await page.evaluate((s) => window.table.begin(s), duel.start(3, 'match.boarder', 'hard')); await page.waitForFunction(() => !window.table.busy && document.querySelector('.tb-hand .card') && !document.querySelector('.tb.enters')); await page.waitForTimeout(300)
      const far = await page.evaluate(() => { const y = () => document.querySelector('[data-do=menu]').getBoundingClientRect().y, was = y(); let far = 0; for (const e of document.querySelectorAll('.tb-hand .card, .tb-end')) { e.scrollIntoView({ block: 'end' }); far = Math.max(far, Math.abs(y() - was)); for (const q of [e, ...e.querySelectorAll('button')]) { q.focus?.(); far = Math.max(far, Math.abs(y() - was)) } } return far })
      await page.close(); if (far > 0.5) return `at ${size.viewport.width} the bar goes ${far} px over the edge`
    } return true
  },
  'on a phone every order she can have lies on the screen, and a finger gives it': async () => { // (a player on the phone, 2026-12-23: "'Swing to starboard now' is wholly off the screen": four ships were out, and the part had cost 60 steel)
    const s = { ...structuredClone(all), parts: ['telegraph', 'bowTugs'], helm: null, rung: 0, tugged: 0, dash: 0, stuck: 0, still: 0, fire: 0, aim: 0, orders: all.crew }; s.bays[0] = { what: 'gun', card: 'gun' }; s.guns = [null, 'gun', 'gun', 'gun2', 'gun', 'gun']; for (const b of [1, 2, 3, 4, 5]) { s.bays[b] = null; s.shut[b] = null } s.ships = [0, 1, 2, 3].map((i) => ({ ...s.ships[0], id: 90 + i, x: s.x - 4 + i, y: s.y + 5, bay: null })); s.hand = ['slow2', 'lead2', 'boat2', 'tender2', 'frigate2', 'guard2', 'grapple2', 'torpedo2'].map((id, i) => ({ uid: `w${i}`, id })) // eight cards, those with the most words (the lead, 2026-12-23: with six a finger on Fire took up the Slow Torpedo)
    for (const [width, height] of [[844, 390], [844, 340], [667, 375]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000); await page.goto(`file://${file}#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 150000 })
      const begin = async () => { await page.evaluate((s) => window.table.begin(s), s); await page.waitForTimeout(250); await page.waitForFunction(() => !window.table.busy) }; await begin()
      const lie = await page.evaluate(() => [...document.querySelectorAll('.tb-orders button, .tag [data-key]')].map((b) => { const r = b.getBoundingClientRect(), least = b.closest('.tag') ? 26 : 40, x = r.x + r.width / 2, y = r.y + r.height / 2; return { key: b.dataset.key, x, y, ok: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= least && r.width >= least && b.contains(document.elementFromPoint(x, y)) } }))
      const can = await page.evaluate(() => window.table.keys().filter((k) => /^(wheel|tugs|ring|fire|load)/.test(k))); if (can.length !== 12 || !(await page.locator('.outs').isVisible())) return `it should be all seven, five guns to load and the ships that are out: ${can}`
      for (const k of can) { const b = lie.find((q) => q.key === k); if (!b?.ok) return `${k} at ${width}x${height}: ${JSON.stringify(b)}`; await page.touchscreen.tap(b.x, b.y); if (await page.evaluate((k) => window.table.keys().includes(k), k)) return `a finger on ${k} at ${width}x${height} gave no order`; await begin() }
      await page.close()
    } return true
  },
  'Enter held on Sail ends no turn': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.quay() }); await page.waitForTimeout(300)
    for (let i = 0; i < 25; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40) } await page.keyboard.up('Enter')
    await page.waitForTimeout(2500); const turn = await page.evaluate(() => window.table.state.turn); return turn === 1 || `turn ${turn}`
  },
  'a window that changes while she sails leaves the fight in its place': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.quay() }); await page.waitForTimeout(300); await page.evaluate(() => window.table.road.act('sail')); await page.waitForTimeout(250)
    await page.setViewportSize({ width: 900, height: 560 }); const rests = async () => { await page.waitForTimeout(600); await page.waitForFunction(() => window.table.scene.still && !window.table.busy) }; await rests(); const at = () => page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.me.cells?.[0] ?? t.seen.foes[0].cells[0])).map(Math.round) })
    const was = await at(); await page.evaluate(() => dispatchEvent(new Event('resize'))); await rests(); const now = await at(); return was.every((v, i) => Math.abs(v - now[i]) < 4) || `she lies at ${was}, and at ${now} after another change`
  },
  'Menu and Back at a stop is the stop again': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.fought(null) }); await page.waitForTimeout(500); await page.evaluate(() => { void window.table.press('end'); window.table.skip() }); await page.waitForFunction(() => window.table.state.over && !document.querySelector('.road').hidden, null, { timeout: 15000 })
    for (const back of [() => page.evaluate(() => document.querySelector('.tb-panel [data-do=close]').click()), () => page.keyboard.press('Escape')]) { await page.evaluate(() => window.table.menu()); await back(); const l = await lies(page); if (l.menu || !l.road) return `there stands "${l.text}"` } return true
  },
  'Escape opens no menu while somebody is led': async (page) => {
    await page.evaluate(() => { const t = window.table; t.begin(t.state, undefined, { only: () => false, pressed() {} }) }); await page.keyboard.press('Escape'); return !(await lies(page)).menu || 'the menu is open'
  },
  'the picture stands while one gives orders, and Undo with it': async (page) => {
    const at = () => page.evaluate(() => { const t = window.table, u = document.querySelector('[data-do=undo]').getBoundingClientRect(), g = document.querySelector('.tb-end').getBoundingClientRect(); return [...t.scene.px(t.scene.flat(t.seen.me.at)), u.bottom, g.top].map(Math.round) }), far = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 2)
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => window.table.press('end', true)); await page.waitForFunction(() => !window.table.busy); const began = await at(); await page.waitForTimeout(900); const later = await at(); if (far(began, later)) return `a turn began at ${began}, and stood at ${later} a second later`
      await page.evaluate(() => { const t = window.table, k = t.keys().find((q) => q.startsWith('card:')); return k && t.press(k, true) }); await page.waitForTimeout(700); const then = await at(); if (far(began, then)) return `it stood at ${began}, and after an order at ${then}`
    } return true
  },
  'a card dropped on nothing says where it goes, and a box closes with a press beside it': async (page) => {
    await page.waitForFunction(() => !document.querySelector('.tb.enters') && ![...document.querySelectorAll('.tb-hand .card')].some((c) => c.style.visibility || c.getAnimations().length), null, { polling: 100 }) /* the hand is dealt */
    const [x, y] = await page.evaluate(() => { const r = document.querySelector('.tb-hand .card').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 30] }); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(900, 90, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(150)
    if (!(await page.evaluate(() => document.querySelector('.tag.whynot')?.innerText.trim()))) return 'the drop said nothing'
    await page.evaluate(() => window.table.menu()); await page.mouse.click(4, 270); if ((await lies(page)).menu) return 'the box stands after a press beside it'
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); return !(await lies(page)).menu || 'Escape opened the menu'
  },
  // Her Corvette stood before her own loaded gun and nothing said so: "they won that fight by moving it by accident" (a player who won act 1, 2026-12-23)
  'a ship of hers before her loaded gun is named on Fire, and at the ship while he is pointed at': async (page) => {
    const s = duel.now(duel.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], still: 1 }); [s.him.x, s.him.y] = cell(s, 0, 6); Object.assign(s.him, { face: s.face, ships: [], hand: [], still: 1 }); s.bays[4] = { card: 'gun', what: 'gun', hull: 1 }; shipIn(s, 'corvette', cell(s, 0, 3)); Object.assign(s.ships[0], { on: 'here', keep: [0, 3] })
    await page.evaluate((s) => window.table.begin(s), duel.step(s, 'his:').state); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters') && !window.table.busy)
    const fire = await page.evaluate(() => document.querySelector('[data-key=fire]').innerText); if (!fire.includes('Corvette is in the way')) return `Fire says ${fire.replace(/\n/g, ' ')}`
    await page.mouse.move(...await page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.him.at), t.scene.UP) })); await page.waitForTimeout(300); return await page.evaluate(() => document.querySelector('.tag.inway')?.innerText === 'Corvette is in the way') || 'nothing at the ship'
  },
  // Held by a Grapple, a torpedo at her side, his ram next turn and a ship of hers idle: five lines pushed "End turn" out over its edge on the phone (the lead, 2026-12-23)
  'End turn and what it costs stand whole, whatever else there is to say': async (page) => {
    const s = duel.now(duel.start(1, 'match.deadstop', 'hard', { deck: ['gun', 'torpedo', 'corvette', 'torpedo', 'boat'] })), [x, y] = cell(s, -1, -3); Object.assign(s, { rubble: [], ships: [], grip: 2, mass: [], torps: [{ id: 90, kind: 'torpedo', card: 'torpedo', mine: 0, x, y, face: (s.face + 1) % 4, n: 4, run: 3, hull: 1 }] })
    ;[s.him.x, s.him.y] = cell(s, -4, -7); Object.assign(s.him, { face: (s.face + 1) % 4, ships: [], bays: Array.from({ length: 6 }, () => ({ card: 'long', what: 'gun', hull: 1 })) }); shipIn(s, 'corvette', cell(s, -5, -5))
    const held = duel.see(s).waits ? duel.step(s, 'his:').state : s
    for (const size of [null, [844, 390], [667, 375]]) { if (size) { await page.close(); page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000); await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state) }
      for (const [is, state] of [['costs 2', held], ['she is lost', { ...held, lights: 2 }]]) {
        await page.evaluate((s) => window.table.begin(s), state); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters')); const [text, ...out] = await page.evaluate(() => { const b = document.querySelector('.tb-end'), q = b.getBoundingClientRect(); return [b.innerText.replace(/\s*\n\s*/g, ' | '), ...[...b.children].map((e) => e.getBoundingClientRect()).map((r) => Math.min(r.top - q.top, q.bottom - r.bottom, r.height - 10, q.right - r.right))] })
        if (!text.startsWith(`End turn | ${is}`) || text.split(' | ').length > 4 || text.split(' | ').length < 3 || out.some((n) => n < 0)) return `${size ?? 'on the desk'}: "${text}", inside by ${out.map(Math.round)}`
      } } return true
  },
  // Three captains had her Throttle, Side Plates and Standing Patrol in their box (a player who won act 1, 2026-12-23): the places of her six bays were read for him too
  'the box of a captain and his page name his parts, and none of hers': async (page) => {
    const s = duel.start(3, 'match.headlong', 'hard', { deck: Array(9).fill('corvette'), parts: ['telegraph', 'patrol'], sits: [null, 'telegraph', null, 'patrol', null, null] }), names = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(here, '../names/shadow.json'), 'utf8')).parts).map(([id, w]) => [id, w.name]))
    await page.evaluate((s) => window.table.begin(s), s); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters'))
    const [x, y] = await page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.him.at), t.scene.UP) }), told = async (where, sel) => { const all = await page.evaluate((sel) => document.querySelector(sel)?.innerText ?? '', sel), has = Object.keys(names).filter((id) => all.toLowerCase().includes(names[id].toLowerCase())); return String(has) === 'ram' || `${where}: ${has.map((id) => names[id]).join(', ') || 'no part'}` }
    await page.mouse.move(x, y); await page.waitForTimeout(300); const box = await told('his box', '.tb-info'); if (box !== true) return box
    await page.click('.tb-him'); await page.waitForTimeout(300); return told('his page', '.tb-panel')
  },
  // (The owner's helper, 2026-12-23: "a Corvette missed, and the next press, meant for the Fighters, sent the Corvette". Pressed or dragged, a ship or a card, by a finger as by the mouse.)
  ...Object.fromEntries([false, true].map((phone) => [`${phone ? 'a finger' : 'the mouse'}: what missed is put down, and a press on another ship of hers takes that one up and sends nothing`, async (page) => {
    if (phone) { await page.close(); page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000); await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 150000 }) }
    const n = { ship: 0, dragged: 0, other: 0, card: 0, 'card dragged': 0 }; for (const [i, s] of [...full, duel.step(duel.start(3, 'match.boarder', 'hard'), 'his:').state].entries()) /* the last one is fresh: its cards go */ { const r = await page.evaluate(async ({ s, kind }) => {
      const t = window.table, sc = t.scene, w = (ms) => new Promise((go) => setTimeout(go, ms)), canvas = document.querySelector('canvas'), send = (el, type, [x, y]) => el.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1, pointerType: kind })), press = async (el, at) => { if (!at) return; send(el, 'pointerdown', at); send(el, 'pointerup', at); await w(30) }, off = async () => { dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(20) }
      t.begin(s); await w(300); for (let k = 0; k < 60 && !sc.still; k++) await w(100); const was = t.state, wrong = [], n = { ship: 0, dragged: 0, other: 0, card: 0, 'card dragged': 0 }
      const open = (x, y) => document.elementFromPoint(x, y) === canvas, at = (q) => { const [x, y] = sc.px(sc.flat(q.cell), 0); return open(x, y) && sc.bodyUnder(x, y)?.id === q.id ? [x, y] : null }
      const miss = () => { for (let y = 70; y < innerHeight - 40; y += 23) for (let x = 40; x < innerWidth - 40; x += 31) if (open(x, y) && !sc.bodyUnder(x, y) && !t.under(x, y)) return [x, y]; return null }, ours = t.seen.ships.filter((q) => q.mine && q.bay == null && q.cells.length && at(q))
      const tried = (what, how) => { n[how]++; if (t.state !== was) { wrong.push(`${what}: an order was given`); t.undo() } else if (t.held) wrong.push(`${what}: ${t.held} is still held`) }
      for (const a of ours) { await press(canvas, at(a)); if (t.held !== a.id) { await off(); continue }
        const nowhere = miss(); if (nowhere) { await press(canvas, nowhere); tried(`${a.id} pressed to nowhere`, 'ship'); await off(); const from = at(a); if (from) { send(canvas, 'pointerdown', from); send(canvas, 'pointermove', [from[0] + 20, from[1] + 20]); send(canvas, 'pointermove', nowhere); send(canvas, 'pointerup', nowhere); await w(30); tried(`${a.id} dropped nowhere`, 'dragged') } await off() }
        for (const b of ours) { const to = b !== a && at(b); if (!to) continue; await press(canvas, at(a)); if (t.held !== a.id || !at(b)) { await off(); continue } await press(canvas, at(b)); n.other++; if (t.state !== was) { wrong.push(`${a.id} was sent by a press on ${b.id}`); t.undo(); await w(30) } else if (t.held === a.id) wrong.push(`${a.id} is held after a press on ${b.id}`); await off() } }
      for (const c of [...document.querySelectorAll('.tb-hand .card[data-uid]:not(.boat):not(.off)')].map((e) => e.dataset.uid)) { const el = () => document.querySelector(`.tb-hand .card[data-uid="${c}"]`), r = el().getBoundingClientRect(), on = [r.x + r.width / 2, r.y + 30]; await press(el(), on); if (t.held !== c) { await off(); continue } const nowhere = miss(); if (!nowhere) { await off(); continue } await press(canvas, nowhere); tried(`${c} pressed to nowhere`, 'card'); await off(); send(el(), 'pointerdown', on); send(document.querySelector('.tb'), 'pointermove', [on[0], on[1] - 40]); send(document.querySelector('.tb'), 'pointermove', nowhere); send(document.querySelector('.tb'), 'pointerup', nowhere); await w(30); tried(`${c} dropped nowhere`, 'card dragged'); await off() }
      return { n, wrong } }, { s, kind: phone ? 'touch' : 'mouse' }); if (r.wrong.length) return `board ${i + 1}: ${r.wrong.length} of ${JSON.stringify(r.n)}: ${r.wrong.slice(0, 5).join('; ')}`; for (const k in n) n[k] += r.n[k] }
    if (phone) await page.close(); return Object.values(n).every((q) => q > 1) || `too few were tried: ${JSON.stringify(n)}`
  }])),
  // "x2" beside a ship was half a button and half a label, and moved away from under the pointer (a player who won five stops, 2026-12-23)
  'all of the "×2" beside a ship is the button': async (page) => {
    for (const part of [0.1, 0.9]) { await page.evaluate((s) => window.table.begin(s), full[2]); await page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters') && document.querySelector('.tag [data-key^="twice:"]'))
      const [id, x, y] = await page.evaluate((part) => { const b = document.querySelector('.tag [data-key^="twice:"]'), r = b.closest('.tag').getBoundingClientRect(); return [b.dataset.key.slice(6), r.x + r.width * part, r.y + r.height / 2] }, part)
      await page.mouse.click(x, y); await page.waitForTimeout(300); if (!(await page.evaluate((id) => window.table.seen.ships.find((q) => q.id === id).twice, id))) return `a press at ${part * 100}% of it does nothing`
    } return true
  },
  // A finger wants about 44 points of ground, and the picture has not the room (a fight filmed with a finger at 844x390, 2026-12-23: the "×2" at a ship is 20 by 17, "?" 25 by 30, the piles 111 by 30)
  'a finger that comes down beside "×2", "?", Menu or the piles has hit it': async (page) => {
    await page.close(); page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000); await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state); let n = 0
    const stands = () => page.waitForFunction(() => window.table.scene.still && !document.querySelector('.tb.enters') && !document.querySelector('.tb-hand').getAnimations({ subtree: true }).length), said = () => page.evaluate(() => (document.querySelector('.tb-panel').hidden ? '' : document.querySelector('.tb-panel').innerText))
    for (const what of ['.tag [data-key^="twice:"]', '.tb-top [data-do=how]', '.tb-top [data-do=menu]', 'button.piles']) for (const [dx, dy, bare] of [[-22, 0], [22, 0], [0, -19], [0, 19], [-21, 0, true], [21, 0, true], [0, -19, true], [0, 19, true]]) { // bare: a browser that gives the press to what lies exactly under it, and not to the button beside it
      await page.evaluate((s) => window.table.begin(s), full[2]); await stands(); const at = await page.evaluate(([what, dx, dy]) => { const b = [...document.querySelectorAll(what)].find((e) => e.checkVisibility()), r = b.getBoundingClientRect(), [x, y] = [r.x + r.width / 2 + dx, r.y + r.height / 2 + dy]; const on = document.elementFromPoint(x, y); return y > 0 && x > 0 && (on === b || on?.tagName === 'CANVAS') ? { x, y, id: b.dataset.key?.slice(6) } : null }, [what, dx, dy]); if (!at) continue
      n++; if (bare) await page.evaluate(({ x, y }) => { const on = document.elementFromPoint(x, y), o = { clientX: x, clientY: y, bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', detail: 1 }; for (const type of ['pointerdown', 'pointerup', 'click']) on.dispatchEvent(new PointerEvent(type, o)) }, at); else await page.touchscreen.tap(at.x, at.y); await page.waitForTimeout(350); if (at.id ? !await page.evaluate((id) => window.table.seen.ships.find((q) => q.id === id).twice, at.id) : !await said()) return `${what}: a tap ${dx}, ${dy} from its middle does nothing`; if (!at.id) await page.evaluate(() => { document.querySelector('.tb-panel').hidden = true })
    } await page.close(); return n > 4 || `only ${n} taps lay on the board`
  },
  // Two taps on End turn, and the finger lay on it for longer than half a second at the second, which showed the end of the turn: the turn after went by unseen (filmed with a finger at 844x390, 2026-12-23)
  'a tap that shows the end of a turn orders nothing, however long the finger lies there': async () => {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(150000); await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state); await page.evaluate((s) => window.table.begin(s), struck); await page.waitForFunction(() => !window.table.busy && !document.querySelector('.tb.enters'))
    const turn = () => page.evaluate(() => window.table.state.turn), was = await turn(), { x, y, width, height } = await page.locator('.tb-end').boundingBox(), cdp = await page.context().newCDPSession(page), touch = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + width / 2, y: y + height / 2 }] }), tap = async (ms = 0) => { await touch('touchStart'); if (ms) { await page.waitForFunction(() => !window.table.busy, null, { timeout: 40000 }); await page.waitForTimeout(ms) } await touch('touchEnd') }
    await page.evaluate(() => addEventListener('pointerdown', () => { window.during = window.table.busy }, true)); let now
    for (let i = 0; i < 4; i++) { await page.evaluate((s) => window.table.begin(s), struck); await page.waitForFunction(() => !window.table.busy); await tap(); await page.waitForFunction(() => window.table.busy); await tap(600); await page.waitForTimeout(300); await page.waitForFunction(() => !window.table.busy, null, { timeout: 40000 }); now = await turn(); if (await page.evaluate(() => window.during)) break /* on a slow machine the turn may be over before the second finger comes, and then it rightly ends the next */; now = null }
    if (now === null) return 'no finger came while the turn played'; if (now !== was + 1) return `${now - was} turns went by`; await tap(); await page.waitForTimeout(300); const next = await turn(); await page.close(); return next === was + 2 || 'the tap after it does nothing'
  },
  'a run that opens in a fight has the pictures of its hand at once': async (page) => { // (the lead, 2026-12-23: Frigate, Boarding Pod and Fighters had none on two stills; the last of five stood 12 seconds after the hand)
    await page.evaluate(() => { window.table.road.state = window.table.road.rules.step(window.quay(), 'sail').state }); await page.waitForTimeout(300)
    await page.addInitScript(() => { const look = () => { const all = [...document.querySelectorAll('.tb-hand .card[data-thing]:not(.plate)')]; if (all.length) window.bare = all.filter((e) => !getComputedStyle(e).getPropertyValue('--thing').trim()).map((e) => e.dataset.thing); else requestAnimationFrame(look) }; requestAnimationFrame(look) })
    await page.reload(); await page.waitForFunction(() => window.bare, null, { timeout: 40000 }); const bare = await page.evaluate(() => window.bare); return !bare.length || `without a picture: ${bare.join(', ')}`
  },
  'a road whose fight is over goes on at its stop': async (page) => {
    await page.evaluate(() => { window.table.road.state = window.fought('won') }); await page.waitForTimeout(400); return (await lies(page)).road || 'the finished fight lies there'
  },
}
const does = async ([name, go]) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 540 } }), errors = []; page.on('pageerror', (e) => errors.push(e.message)); await page.addInitScript(helpers)
  try { page.setDefaultTimeout(150000); await page.goto(`file://${file}?ship=block#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 150000 }); const r = await go(page); return [name, r === true && errors.length ? errors[0] : r] } catch (e) { return [name, e.message.split('\n')[0]] } finally { await page.close() }
}
try { const all = [], left = Object.entries(CASES).filter(([name]) => name.includes(process.argv[3] ?? '')); await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) all.push(await does(left.shift())) })); for (const [name, r] of all) console.log(r === true ? 'holds ' : 'FAILS ', name, r === true ? '' : `: ${r}`); process.exitCode = all.every(([, r]) => r === true) ? 0 : 1 } finally { await browser.close() }
