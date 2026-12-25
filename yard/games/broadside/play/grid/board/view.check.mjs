#!/usr/bin/env node
// What the picture of a fight promises as every turn begins, on the built page, in every fight and against every captain: node grid/board/view.check.mjs [page.html] [desk|phone] [only=<part of a fight's id>] [pics=where/name] [turns=file: the turns are played once and kept there] from yard/games/broadside/play. One browser, some minutes. Exits 1 when something does not hold.
// Asked of each turn, once what he can do in the turn after is thought out: she, he, the places where they will lie and everybody who strikes her now or can strike next lie free of the hand, the buttons and the top; every number stands whole on the page, on no other number and under nothing; and a space is not smaller than the board allows.
// (The owner, 24 December 2026: "visually it can be kinda hard to see what's coming up".) The fights are played by the repository's own player (../../_bench/moments.mjs), and each turn is laid before the page as a state.
import { createRequire } from 'node:module'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { turns } from '../../_bench/moments.mjs'
import * as rules from '../shadow/rules.mjs'
import { future } from './future.js'
import { sight } from './sight.js'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright'), asked = process.argv.slice(2), after = (word) => asked.find((a) => a.startsWith(word))?.slice(word.length), file = resolve(asked.find((a) => /\.html$/.test(a)) ?? join(here, '../shadow/index.html')), pics = after('pics='), only = after('only=') ?? ''
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const launch = () => chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

/** In the page: what is wrong with the picture as it stands. */
const wrong = ([strikers, smallest]) => {
  const t = window.table, sc = t.scene, plain = (e) => { const { left, right, top, bottom } = e.getBoundingClientRect(); return { left, right, top, bottom } }, seen = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1
  const over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), area = (b) => (b.right - b.left) * (b.bottom - b.top)
  const covers = [...document.querySelectorAll('.tb-top > *, .tb-left > section > *, .tb-right > *, .tb-hand .card, .tb-hand .piles')].filter(seen).map((e) => [e.className.split(' ')[0] || e.dataset.do || e.tagName, plain(e)]), page = { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, under = (b) => covers.filter(([, c]) => over(b, c) > 0.12 * area(b)).map(([n]) => n), out = []
  const plates = [...document.querySelectorAll('.tag:is(.less,.next)')].filter(seen).map((e) => [`${e.innerText.trim()} (${e.dataset.key ?? e.dataset.of})`, plain(e.querySelector('b') ?? e)])
  plates.forEach(([name, b], i) => { for (const [other, c] of plates.slice(0, i)) if (over(b, c) > 0.15 * Math.min(area(b), area(c))) out.push(`the number ${name} lies on ${other}`); if (over(b, page) < area(b) - 2) out.push(`the number ${name} is cut off by the page`); for (const n of under(b)) out.push(`the number ${name} lies under ${n}`) })
  const end = document.querySelector('.tb-end').getBoundingClientRect(); for (const e of document.querySelectorAll('.tb-end .left, .tb-end .next')) { const b = plain(e); if (seen(e) && (b.right > end.right - 2 || b.left < end.left + 2)) out.push(`"${e.innerText.trim()}" does not stand whole on End turn`) }
  const [a, z] = ['.left', '.next'].map((q) => document.querySelector(`.tb-end ${q}`)); if (a && z && over(plain(a), plain(z)) > 0) out.push('the two numbers on End turn lie on each other')
  const box = (cells) => { const all = cells.flatMap((c) => sc.poly(c).map((p) => sc.px(p, 0))), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) } }
  /** One row of a great ship, three spaces, may lie behind a lift: against One Cable, whose rope is long, a phone has no more height than that. */
  const cells = (name, list) => { const behind = [], out1 = []; for (const c of list ?? []) { const b = box([c]), [x, y] = [(b.left + b.right) / 2, (b.top + b.bottom) / 2], dot = { left: x - 4, right: x + 4, top: y - 4, bottom: y + 4 }; if (over(dot, page) < 60) out1.push(c); else behind.push(...under(dot).slice(0, 1)) } if (out1.length) out.push(`${name} lies outside the page`); if (behind.length > 3) out.push(`${name} lies under ${behind[0]}`) }
  cells('she', t.seen.me.cells); cells('where she will lie', t.future?.turns[0]?.after?.me?.cells)
  for (const id of strikers) { const b = sc.framed(id); if (!b) continue; if (over(b, page) < 0.6 * area(b)) { if (![...document.querySelectorAll('.tag[data-rim]')].some((e) => e.dataset.of === id)) out.push(`${id}, who strikes, lies outside the page without a name at its rim`) } else for (const n of under(b)) out.push(`${id}, who strikes, lies under ${n}`) }
  const b = box([t.seen.me.at]), space = Math.round(b.right - b.left)
  if (space > smallest + 1) /* else he is farther off than a page can show: Long Fuse, 13 spaces away, on a phone */
    for (const [name, g] of [['he', t.seen.him], ['where he will lie', t.future?.turns[0]?.after?.him]]) if (g) { const ends = sc.corners(g).map((c) => sc.px(sc.flat(c))); if (ends.some(([x, y]) => x < -4 || x > innerWidth + 4 || y < 0 || y > innerHeight)) out.push(`${name} is cut off by the page`) }
  return { out, space, plates: plates.length }
}

/** How small a space may be, where somebody who must be seen would lie outside else: two thirds of what a board has otherwise (`least` in scene.js). */
const LEAST = { desk: 37, phone: 14 }
const bad = [], spaces = {}; let looked = 0
/** Every other turn as it begins, and the others with her orders given; with each who strikes her with this End turn or can in the turn after, and whether a number of the turn after stands on her: from the one table of the turn, as the page has it. */
const plays = () => rules.ROAD.lineups.filter((l) => l.id.includes(only)).flatMap(({ id }) => [...turns(id, { seed: 5 })].filter(({ begins }) => begins.turn < 10).map(({ begins, given }) => (begins.turn % 2 ? begins : given)).filter((s) => !rules.over(s)).map((s) => {
  const f = future(rules, s, s.him ? 2 : 3), of = (later) => (f.turns[0]?.over ? null : sight(f, later, rules.losses(s))); return [id, s, { strikers: [...of(null)?.heat.keys() ?? []].filter((k) => !/^(me|him)/.test(k)) /* the eye is where it is before he has been thought out */, next: !!of(s.him ? rules.see(s).later : null)?.next.length }]
}))
const kept = after('turns='), states = kept && existsSync(kept) ? JSON.parse(readFileSync(kept, 'utf8')) : plays(); if (kept) writeFileSync(kept, JSON.stringify(states))
const browser = await launch()
for (const [kind, width, height, touch] of [['desk', 1728, 934, false], ['phone', 844, 390, true]].filter(([kind]) => !asked.some((a) => a === 'desk' || a === 'phone') || asked.includes(kind))) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage(); page.setDefaultTimeout(60000); page.on('pageerror', (e) => bad.push(`${kind}: ${e.message}`)); await page.goto(`file://${file}`); await page.waitForFunction(() => window.table?.seen); let least = 1e9
  for (const [id, s, { strikers, next }] of states) {
    await page.evaluate((s) => window.table.begin(s, undefined, null, true), s); await page.waitForFunction(() => { const t = window.table; return !t.busy && !t.begins && t.scene.still && !document.querySelector('.tb.enters') }, null, { polling: 60 }); if (!touch) await page.mouse.move(width / 2, 4)
    if (next) await page.waitForSelector('.tag.next', { state: 'attached', timeout: 9000 }).catch(() => bad.push(`${kind}, ${id}, turn ${s.turn}: what he can do in the turn after does not stand there in nine seconds`)); await page.waitForTimeout(500)
    const { out, space } = await page.evaluate(wrong, [strikers, LEAST[kind]]); looked++; least = Math.min(least, space); if (out.length) { if (pics) await page.screenshot({ path: `${pics}-${kind}-${id}-${s.turn}.png` }); for (const o of out) { bad.push(`${kind}, ${id}, turn ${s.turn}: ${o}`); console.log(`FAILS  ${bad.at(-1)}`) } }
  }
  spaces[kind] = least; await page.context().close()
}
await browser.close()
for (const [kind, n] of Object.entries(spaces)) if (n < LEAST[kind]) { bad.push(`${kind}: a space is only ${n} px wide`); console.log(`FAILS  ${bad.at(-1)}`) }
console.log(bad.length ? `${bad.length} things do not hold in ${looked} turns` : `it holds in ${looked} turns; a space is at least ${Object.entries(spaces).map(([k, n]) => `${n} px on the ${k}`).join(' and ')}`); if (bad.length) process.exit(1)
