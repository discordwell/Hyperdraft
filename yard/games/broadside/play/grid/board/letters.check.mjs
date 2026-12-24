#!/usr/bin/env node
// The words at Large and at Largest, on every kind of page, on a desk and on a phone: node grid/board/letters.check.mjs [page.html] [desk|phone] [large|largest] [only=<part of a page's name>] [pics=where/name] [say] from yard/games/broadside/play, on the built page. Each page is opened at Normal, and there the step is changed as the settings do it (table.tune): nothing is loaded anew. Eight browsers side by side, about two minutes.
// Asked of each: every word that stands at both steps is larger, by the rule of letters.js or by most of it; no word is cut by what it lies in, runs out of its plate or its button or out of the window, lies on another one or is covered; and whatever could be pressed can be pressed. What is so at Normal too is not told.
// (The owner, 2026-12-24: the letters must be able to be larger, in the fight too.)
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from '../../_bench/hand.mjs'
import { fight, run } from '../../_bench/moments.mjs'
import { road } from '../../run/road.mjs'
import * as rules from '../shadow/rules.mjs'

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), arg = (name) => args.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1), { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test'), R = road(rules)
const at = (test) => run((s) => s.place === 'stop' && test(s, R.see(s).stop?.kind)), sails = (kind) => { const s = at((s) => s.at > 1 && R.legal(s).some((k) => k.key === 'sail') && R.step(s, 'sail').state.fighting && R.stopAt(R.step(s, 'sail').state).kind === kind); return s && R.step(s, 'sail').state }
/** Her hand with so many cards in it, in a match a few turns old. */
const IDS = ['gun', 'torpedo', 'frigate', 'corvette', 'fighters', 'spread', 'grapple', 'bombers', 'hold', 'destroyer'], hand = (n, [lineup, turn] = ['match.boarder', 1]) => { const s = turn > 1 ? fight(lineup, turn).begins : rules.start(1, lineup, 'hard'); return { ...s, hand: IDS.slice(0, n).map((id, i) => ({ uid: `9.${i + 1}`, id })) } }
const last = () => { const s = run((s) => s.place === 'stop' && s.act === 2 && R.legal(s).some((k) => k.key === 'sail') && R.stopAt(R.step(s, 'sail').state).kind === 'end' && R.step(s, 'sail').state.fighting); return s && R.step(s, 'sail').state }, over = (s, how) => s && R.stands(s, { ...structuredClone(s.fight), over: how }, true)

/** A match in which she only presses End turn, to its end, as the run keeps it. */
const lost = () => { let s = sails('captain'); for (let i = 0; i < 200 && s.place === 'fight'; i++) { const keys = R.legal(s).map((k) => k.key); s = R.step(s, keys.find((k) => k.startsWith('his')) ?? 'end').state } return s }
/** In the page: the tutorial as far as what is said when its nth lesson is over. In each the first order that is open is given. */
const teach = (n) => `(async () => { table.tune({ ship: 0, room: 0, quick: true, text: 1 }); table.lesson(); for (let i = 1; i < 90; i++) { await new Promise((go) => setTimeout(go, 60)); const e = document.querySelector('.tb-guide'), at = +e.querySelector('small').textContent.split(' ')[0], on = [...e.querySelectorAll('button')].find((b) => /Next|Done/.test(b.textContent)); if (at === ${n} && on) return; if (on) { on.click(); continue } for (const k of table.keys()) { const was = table.state; await table.press(k); if (table.state !== was) break } } })()`

// What is done on a page once it stands. keys: orders of the run there; at: what is pointed at, or tapped; js: anything else, in the page.
const PAGES = [
  ['a hand of five', () => hand(5)], ['a hand of six', () => hand(6)], ['a hand of eight', () => hand(8, ['match.ambush', 4])], ['a hand of ten', () => hand(10)],
  ['a raised card', () => hand(6), { at: '.tb-hand .slot:nth-child(3) .card' }], ['a raised card of nine', () => hand(9), { at: '.tb-hand .slot:nth-child(8) .card' }],
  ['a full board', () => fight('match.salvo', 5)?.given], ['End turn', () => fight('match.salvo', 5)?.given, { at: '.tb-end [data-icon]' }], ['he is pointed at', () => fight('match.ambush', 5)?.given, { at: '.tb-him b' }],
  ['a short fight', () => fight('road.picket', 3)?.given], ['the signs', () => fight('match.salvo', 5)?.given, { js: 'table.how()' }], ['a lesson', () => fight('road.picket', 3)?.given, { js: 'table.lesson()' }], ['a lesson is over', () => fight('road.picket', 3)?.given, { js: teach(2) }], ['a match of the run', () => sails('captain')], ['the last match', last],
  ['the berth', () => R.start(3, 'hard')], ['the berth, picked', () => R.start(3, 'hard'), { keys: ['card:1'] }], ['the wrecks', () => at((s, k) => s.here?.won && k === 'fight')], ['the wrecks, a card pointed at', () => at((s, k) => s.here?.won && k === 'fight'), { at: '.road .hang [data-icon]' }], ['his wreck', () => at((s, k) => s.here?.won && k === 'captain' && s.here.one)],
  ['a look back', lost, { js: 'table.review()' }], ['a signal', () => at((s, k) => k === 'signal')], ['a wreck', () => at((s, k) => k === 'wreck')], ['cover', () => at((s, k) => k === 'quiet')], ['the foundry', () => at((s, k) => k === 'yard' && s.act === 1)], ['the foundry, build', () => at((s, k) => k === 'yard' && s.act === 1), { js: "table.road.act('list:build')" }], ['the foundry, something lost', () => { const s = at((s, k) => k === 'yard' && s.act === 1); return s && { ...s, wrecked: ['frigate', 'corvette'] } }, { js: "table.road.act('list:build')" }], ['the foundry, strike', () => at((s, k) => k === 'yard' && s.act === 1), { js: "table.road.act('list:strike')" }],
  ['the map', () => at((s, k) => k === 'signal'), { js: "table.road.act('side:chart')" }], ['the map, a captain told', () => at((s, k) => k === 'signal'), { js: "table.road.act('side:chart')", at: '.road .stop.captain:not(.past) .mark' }], ['the map, the end told', () => at((s, k) => k === 'yard' && s.act === 1), { js: "table.road.act('side:chart')", at: '.road .stop.end' }], ['the map over a fight', () => sails('fight'), { js: 'table.road.maps()' }],
  ['her deck', () => at((s, k) => k === 'yard' && s.act === 2), { at: '.road .cn-deck', press: true }], ['her deck in a match', () => sails('captain'), { js: 'table.road.lists()' }], ['a lost run', () => over(sails('captain'), 'lost')], ['a won run', () => over(last(), 'won')],
].filter(([name]) => name.includes(arg('only') ?? '')), STEPS = [['large', 1.15], ['largest', 1.3]].filter(([k]) => !['large', 'largest'].some((s) => args.includes(s)) || args.includes(k))
const bad = [], began = Date.now(), say = (...of) => args.includes('say') && console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`, ...of)

/** All that is written on the page now: [{ id, says, size, wrong: [what is wrong with it] }]. */
const reads = () => {
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }), name = (e) => `${e.closest('[class]')?.className.toString().trim().split(/\s+/).slice(0, 2).join('.')}>${e.tagName.toLowerCase()}`, all = [], W = innerWidth, H = innerHeight, /* a box, a list or the raised card lies over the page: what is under it is not read now */ upon = (e) => e.closest('.ic-box,.tb-info,.tb-lift,.tb-panel,.road .over,.road,.tb-ghost'), free = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '*{pointer-events:auto!important}' }))
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), pale = (e, s = getComputedStyle(e)) => /rgba\(.*, 0\)|transparent/.test(s.backgroundColor) && s.backgroundImage === 'none'
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement, says = n.textContent.trim(); if (!says || /^(style|script|title)$/i.test(e.tagName) || !seen(e)) continue; const g = document.createRange(); g.selectNodeContents(n); const size = parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom ?? 1); if (size < 1) continue
    const ink = [...g.getClientRects()].filter((r) => r.width > 1).map((r) => { const y = (r.top + r.bottom) / 2, half = size * (says === '+' ? 0.2 : 0.34); return { left: r.left + 1, right: r.right - 1, top: y - half, bottom: y + half } }); if (!ink.length) continue
    const wrong = new Set(); let scrolls = false, plate = null
    for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a), r = a.getBoundingClientRect(); if (s.display === 'inline' || s.display === 'contents') continue; const beyond = (x, y) => ink.some((q) => (x && (q.left < r.left - 1.5 || q.right > r.right + 1.5)) || (y && (q.top < r.top - 1 || q.bottom > r.bottom + 1)))
      const [x, y] = [s.overflowX, s.overflowY].map((o) => (/auto|scroll/.test(o) ? 'scrolls' : /hidden|clip/.test(o) ? 'cuts' : '')); if ((x === 'scrolls' && a.scrollWidth > a.clientWidth + 1 && beyond(true, false)) || (y === 'scrolls' && a.scrollHeight > a.clientHeight + 1 && beyond(false, true))) { scrolls = true; break }
      if (y === 'scrolls' && a.scrollHeight > a.clientHeight + 1) scrolls = true; if ((x || s.clipPath !== 'none') && beyond(true, false)) wrong.add(`cut at the side by ${name(a)}`); if ((y || s.clipPath !== 'none') && beyond(false, true)) wrong.add(`cut above or below by ${name(a)}`)
      if (!plate && a !== document.body && (!pale(a, s) || parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== 'none' && !/, 0\)/.test(s.borderLeftColor))) { plate = a; if (says !== '+' /* it hangs on the corner of a picture */ && beyond(true, true)) wrong.add(`runs out of ${name(a)}`) } if (s.position === 'fixed') break
    }
    if (!scrolls) { if (ink.some((q) => q.left < -1 || q.right > W + 1 || q.top < -1 || q.bottom > H + 1)) wrong.add('runs out of the window')
      const on = new Set(); for (const q of ink) for (const f of [0.15, 0.5, 0.85]) { const t = document.elementFromPoint(q.left + (q.right - q.left) * f, (q.top + q.bottom) / 2); if (t && t !== e && !t.contains(e) && !e.contains(t) && !t.matches('canvas') && !t.matches('.hit,.tb-hand .card' /* the place of a card, which stays where it is while what is drawn goes aside */) && upon(t) === upon(e) && (!pale(t) || t.textContent.trim())) on.add(name(t)) } if (on.size) wrong.add(`covered by ${[...on].join(', ')}`) }
    all.push({ id: `${e.closest('.phone .road.wide4 .stop') ? 'road.wide4 ' : ''}${name(e)}`, says, size, ink, e, wrong, scrolls, on: upon(e) })
  }
  const free2 = all.filter((q) => !q.scrolls); for (const [i, a] of free2.entries()) for (const b of free2.slice(i + 1)) if (a.on === b.on && !a.e.contains(b.e) && !b.e.contains(a.e) && a.ink.some((p) => b.ink.some((q) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2))) a.wrong.add(`lies on "${b.says.slice(0, 30)}"`)
  free.remove(); const shut = [...document.querySelectorAll('button:enabled')].filter(seen).filter((b) => { const r = (b.querySelector(':scope>.hit') ?? b).getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (!r.width || x < 0 || y < 0 || x > W || y > H) return !b.closest('.all,.cards,.rows,.hangs,.turns'); const t = document.elementFromPoint(x, y); b.under = t && !b.contains(t) && !t.contains(b) && name(t); return b.under }).map((b) => `${name(b)} "${b.innerText.trim().slice(0, 30)}"${b.under ? ` (under ${b.under})` : ''}`)
  return { words: all.map(({ id, says, size, wrong }) => ({ id, says, size, wrong: [...wrong] })), shut, wide: document.scrollingElement.scrollWidth > W + 1 }
}
/** Words that may go when there is no room for them: those of a card in the hand, which are told when it is raised, the second of two turns that would lie on the first (page.js), and what a stop is called where four lanes lie on a phone: it is told below when the stop is pressed; and on the small picture of her below the map the names of her parts, which are told at the bay that is pointed at (road.js, brought). */
const GOES = /^brief|^tag\.when|^road\.wide4 .*stop|^full>b/

const rests = async (page) => { await page.waitForTimeout(120); await page.waitForFunction(() => window.table.scene.still && !window.table.busy && !window.table.road?.moves && !document.querySelector('.tb.enters,.tb.flies,.tb.leads,.sailing') && !document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity), null, { timeout: 12000, polling: 50 }).catch(() => {}); await page.waitForTimeout(120) }
async function over_(phone, pages, k) {
  const size = phone ? 'phone' : 'desk', browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
  try {
    const page = await (await browser.newContext({ viewport: phone ? { width: 844, height: 390 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce', deviceScaleFactor: 1 })).newPage(); page.setDefaultTimeout(60000); if (!arg('pics')) await page.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) WebGL2RenderingContext.prototype[k] = () => {} }) /* only the words are looked at, and drawing what lies behind them takes the longest */; let at = ''; page.on('pageerror', (e) => /, large/.test(at) && bad.push(`${size}, ${at}: ${String(e.stack).slice(0, 700)}`))
    await page.goto(`${pathToFileURL(resolve(args.find((a) => a.endsWith('.html')) ?? join(here, '../shadow/index.html'))).href}#fight`); await page.waitForFunction(() => window.table?.state)
    const tune = (text) => page.evaluate((text) => window.table.tune({ ship: 1, room: 1, quick: false, text }), text), finger = phone && await page.context().newCDPSession(page)
    for (const [name, make, does = {}] of pages) { at = name
      const state = make(), says = (step, what) => bad.push(`${size}, ${step}, ${name}: ${what}`); if (!state) { says('all', 'nobody comes there'); continue }
      await tune(1); if (phone) await page.touchscreen.tap(422, 60); else await page.mouse.move(3, 460) /* nothing lies there */; await page.evaluate((s) => { document.querySelector('.tb-guide .skip')?.click(); if (s.place) window.table.road.state = s; else window.table.begin(s) }, state); await rests(page)
      for (const key of does.keys ?? []) await page.evaluate((k) => window.table.road.act(k), key); if (does.js) await page.evaluate(does.js); await page.evaluate(() => dispatchEvent(new Event('resize'))); await rests(page)
      /** Pointed at anew at each step, for where it stands has changed. */
      const points = async () => { if (!does.at) return; if (phone) await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => {}); else await page.mouse.move(3, 460); const q = await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((e) => e.checkVisibility({ visibilityProperty: true })), r = e?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + Math.min(r.height / 2, 24)] }, does.at); if (!q) return says('all', `there is no ${does.at}`)
        if (does.press) return phone ? page.touchscreen.tap(...q) : page.mouse.click(...q); if (!phone) { await page.mouse.move(q[0] - 3, q[1]); await page.mouse.move(...q) } else if (/data-icon|\.fire|him/.test(does.at)) { await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1] }] }); await page.waitForTimeout(420) } else await page.touchscreen.tap(...q); await page.waitForTimeout(250) }
      const look = async (step) => { at = `${name}, ${step}`; await rests(page); if (does.at && (step === 'normal' || (!does.press && !(phone && /card/.test(does.at) /* a finger that taps a raised card again puts it down */)))) { await points(); await rests(page) } if (arg('pics')) await page.screenshot({ path: `${arg('pics')}-${size}-${name.replace(/,? /g, '-')}-${step}.png` }); return page.evaluate(reads) }
      const own = await look('normal'), had = (q, w) => own.words.some((o) => o.id === q.id && o.says === q.says && o.wrong.some((v) => v.split(' ').slice(0, 2).join() === w.split(' ').slice(0, 2).join()))
      for (const [step, factor] of STEPS) {
        await tune(factor); const now = await look(step)
        for (const q of now.words) { for (const w of q.wrong) if (!had(q, w)) says(step, `"${q.says.slice(0, 40)}" (${q.id}, ${q.size.toFixed(1)}) ${w}`)
          const was = own.words.filter((o) => o.id === q.id && o.says === q.says).map((o) => o.size); if (was.length && !was.some((px) => q.size > px * 1.001 && q.size >= px + Math.min(px, 16) * (factor - 1) * 0.6)) says(step, `"${q.says.slice(0, 40)}" (${q.id}) is ${q.size.toFixed(1)} and was ${was[0].toFixed(1)}`) }
        for (const o of own.words) if (!GOES.test(o.id) && !now.words.some((q) => q.says === o.says)) says(step, `"${o.says.slice(0, 40)}" (${o.id}) is gone`)
        for (const b of now.shut) if (!own.shut.some((o) => o.split(' (')[0] === b.split(' (')[0])) says(step, `${b} cannot be pressed`); if (now.wide) says(step, 'the page scrolls to the side')
      }
      if (phone && does.at) await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => {}); await page.evaluate(() => { const b = document.querySelector('.tb-panel:not([hidden]) [data-do=close]'); b?.click() }); await tune(1); say(size, k, name)
    }
  } finally { await browser.close() }
}
const PARTS = Math.min(4, PAGES.length)
await Promise.all([false, true].filter((phone) => !args.includes(phone ? 'desk' : 'phone')).flatMap((phone) => Array.from({ length: PARTS }, (_, k) => over_(phone, PAGES.filter((_, i) => i % PARTS === k), k))))
if (bad.length) { console.error([...new Set(bad)].sort().join('\n')); process.exitCode = 1 } else console.log(`${PAGES.length} pages, ${STEPS.map(([s]) => s).join(' and ')}: every word grows and none is cut or covered`)
