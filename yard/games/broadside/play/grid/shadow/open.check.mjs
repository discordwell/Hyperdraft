// Does the built page open and play? node grid/shadow/open.check.mjs from play/: opens it, plays forty legal keys of a fight and forty of a run through the page's own table, and fails on any error. About half a minute.
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DECKS, FOES_OF, legal, over, start, step, veiled } from './rules.mjs'
import { FOES, fid } from './core.mjs'
import { answer } from '../players/captain.mjs'
import { REGULAR } from '../players/match.mjs'
FOES_OF['one of each'] = Object.keys(FOES).filter((kind) => !FOES[kind].great /* half of a captain: with him only */).map((kind, i) => [0, kind, 12 - 5 * (i % 5), i < 5 ? 6 : -7]); const every = start(1, 'one of each', 'hard', { deck: DECKS.first })
const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 540 } }), errors = []
  page.on('pageerror', (e) => errors.push(e.stack.slice(0, 600))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 600)))
  await page.goto(`file://${join(here, 'index.html')}?ship=block#fight`); await page.waitForFunction(() => window.table?.state, null, { timeout: 40000 })
  const did = await page.evaluate(() => { const R = window.table.road?.rules, out = { run: 0, end: '' }; if (!R) return out; let s = R.start(3, 'hard'), n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
    for (let i = 0; i < 400 && !s.end && s.place !== 'fight'; i++) { const k = R.legal(s); s = R.step(s, k[Math.floor(die() * k.length)].key).state; window.table.road.state = s; out.run++ } out.end = s.place; return out })
  // A picture that is wanted at once is there, whatever is being read beside the page meanwhile. (23 December: it came back empty and was kept, and a Frigate stood in the first hand on an empty deck.)
  const empty = await page.evaluate(async () => { const c = window.table.scene.cards, blank = (cv) => !cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.some(Boolean), out = new Set(); await c.ready(); let going = true, n = 0; const all = Promise.all(['gun', 'torpedo', 'corvette', 'fighters', 'frigate', 'tug'].map((id) => c.draw(id, 200, 160, true))).then((list) => { going = false; if (list.some(blank)) out.add('one beside the page') })
    while (going && n < 400) { n++; if (blank(c.draw('corvette', 40, 32))) out.add('a card'); if (blank(c.stand('frigate', 40, 32))) out.add('a thing of the hand'); if (blank(c.above([], 60, 30))) out.add('her hull'); await new Promise((go) => setTimeout(go)) } await all; return n > 1 ? [...out] : ['nothing was read beside the page: this check shows nothing'] })
  if (empty.length) throw new Error(`empty pictures: ${empty.join(', ')}`)
  // No small ship may be drawn as a great one because a captain has its name. (23 December: every Boarder of a short fight was the whole ship of the captain Boarder, and lay across hers.)
  const great = await page.evaluate(async ([s, foes]) => { const T = window.table; T.begin(s); await new Promise((go) => setTimeout(go, 200)); if (!T.scene.great('me')) return ['nobody, not even she']; return foes.filter(([id]) => T.scene.great(id)).map(([, kind]) => kind) }, [every, every.foes.map((f) => [fid(f), f.kind])])
  if (great.length) throw new Error(`drawn as great ships: ${great.join(', ')}`)
  // A great ship goes and swings; it never jumps. (23 December: at the moment of the ram he stood three spaces back, where his move had begun, and the blow fell on empty space.)
  const ram = start(5, 'match.headlong'); Object.assign(ram, { helm: null, rubble: [], ships: [], face: 0 }); Object.assign(ram.him, { helm: null, ships: [], hand: [], deck: [], bays: ram.him.bays.map(() => null), face: 1, x: ram.x, y: ram.y - 7, dash: 0, speed: 3 })
  const jumps = await page.evaluate(async (s) => { const T = window.table, sc = T.scene, out = []; T.begin(s); for (let i = 0; i < 400 && (T.busy || !T.keys().includes('end')); i++) await new Promise((go) => setTimeout(go, 50)); T.press('end'); let was = null, met = false, far = -Infinity
    for (let i = 0, on = 40; i < 600 && on; i++) { if (met) on--; sc.tick(0.04, false); await new Promise((go) => setTimeout(go)); const now = ['him', 'me'].map((id) => sc.where(id)); met ||= was && now[1][1] - was[1][1] > 1; /* she is pushed */ far = Math.max(far, now[0][1]); if (far - now[0][1] > sc.S * 1.2) out.push(`he stands ${((far - now[0][1]) / sc.S).toFixed(1)} spaces back at step ${i}`); was = now }
    return met ? out.slice(0, 3) : ['he never reached her'] }, ram)
  if (jumps.length) throw new Error(`a great ship jumps: ${jumps.join(', ')}`)
  // A bow shows the plates it has left, on every turn after the one that took one. (23 December: the rules said `plates` and the ship asked for `left`, so each that was torn off stood there again.)
  const worn = start(5, 'match.fuse'); worn.worn = 1; worn.him.worn = 3; const stand = await page.evaluate((s) => { const T = window.table; T.begin(s); return ['me', 'him'].map((id) => T.scene.plates(id)) }, worn)
  if (stand.join() !== '3,1') throw new Error(`plates on her bow and on his: ${stand}, and not 3,1`)
  // What is small never goes back either. (23 December: his torpedo came as far as her side, was back where it had set out, and came once more before it struck.)
  const comes = start(5, 'match.fuse'); Object.assign(comes, { rubble: [], ships: [], waits: 0, torps: [{ id: 101, kind: 'torpedo', x: comes.x + 1, y: comes.y + 4, face: 3, mine: 0, card: 'torpedo', n: 4, run: 3, turns: 0, hull: 1 }] }); Object.assign(comes.him, { ships: [], x: comes.x + 4, y: comes.y + 12 })
  const twice = await page.evaluate(async (s) => { const T = window.table, sc = T.scene; T.begin(s); for (let i = 0; i < 400 && (T.busy || !T.keys().includes('end')); i++) await new Promise((go) => setTimeout(go, 50)); const [, z0] = sc.where('s101'); T.press('end'); let near = z0, back = 0
    for (let i = 0; i < 40; i++) { sc.tick(0.04, false); await new Promise((go) => setTimeout(go)); const at = sc.where('s101'); if (!at) break; back = Math.max(back, at[1] - near); near = Math.min(near, at[1]) }
    return z0 - near < sc.S ? 'it never came' : back > sc.S / 4 ? `it is ${(back / sc.S).toFixed(1)} spaces back` : '' }, comes)
  if (twice) throw new Error(`his torpedo: ${twice}`)
  // A card may be meant for the whole of her and not for one bay: then the light goes up in none, and nothing falls over it. (23 December: pointing at such a place threw, and the page stood still.)
  const whole = await page.evaluate((s) => { const T = window.table; T.begin(s); try { T.scene.over([T.seen.me.at]); T.scene.over(null); return '' } catch (e) { return String(e) } }, start(5, 'match.headlong'))
  if (whole) throw new Error(`pointing at the whole of her: ${whole}`)
  // A ship of hers that is taken up says what it would do at the one of his it is held over, and nowhere else. (23 December: ships no longer lay in bays, the page still asked for one, and nothing was said; until letter 42 of that day it said so at every one of his at once.)
  const able = start(5, 'match.fullside'), small = (id, x, y) => ({ id, kind: 'corvette', card: 'corvette', x, y, face: able.face, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [0, 4], prey: null, boarded: 0, age: 1, struck: 0, rests: 0, twice: 0 })
  Object.assign(able, { rubble: [], waits: 0, ships: [small(101, able.x, able.y - 3)] }); Object.assign(able.him, { x: able.x, y: able.y - 11, ships: [small(102, able.x + 3, able.y - 4)] })
  const [px, py] = await page.evaluate(async (s) => { const T = window.table; T.begin(s); for (let i = 0; i < 400 && (T.busy || !T.keys().includes('end')); i++) await new Promise((go) => setTimeout(go, 50)); return T.scene.px(T.scene.flat(T.seen.ships.find((p) => p.id === 's101').cell), T.scene.UP) }, able)
  await page.mouse.move(px, py); await page.mouse.click(px, py); await page.waitForTimeout(400); if (await page.locator('.tag.does').count()) throw new Error('a ship that is held over nothing says what it would do')
  const [fx, fy] = await page.evaluate(() => window.table.scene.px(window.table.scene.flat(window.table.seen.ships.find((p) => p.id === 's102').cell), 0)); await page.mouse.move(fx, fy, { steps: 4 }); await page.waitForTimeout(400); const signs = await page.locator('.tag.does').allInnerTexts()
  if (signs.length !== 1 || !signs[0].trim()) throw new Error(`a ship held over one of his says ${JSON.stringify(signs)} and not one thing: ${JSON.stringify(await page.evaluate(() => ({ held: window.table.held, near: window.table.near, q: window.table.seen.ships.map((p) => [p.id, p.foes, p.him, p.sent]) })))}`); await page.mouse.move(2, 2)
  // Who has broken up stays broken when the turn is over, and the map gets to know where he lies. (23 December: he broke, and was whole again a moment later under the words that said he was beaten.)
  let last = null, f = null; for (let seed = 1; seed <= 20 && !(f && over(f) === 'won' && f.him.lights <= 0); seed++) { last = null; f = start(seed, 'match.inout', 'regular'); f.him.lights = 2; for (let i = 0; i < 300 && !over(f); i++) { const has = (key) => legal(f).some((k) => k.key === key); if (!has('end')) { f = step(f, legal(f)[0].key).state; continue } for (const key of answer(veiled(f), undefined, REGULAR)) if (has(key)) f = step(f, key).state; if (!over(f)) { last = f; f = step(f, 'end').state } } }
  if (over(f) !== 'won' || f.him.lights > 0) throw new Error('in twenty matches nobody broke him'); const lies = await page.evaluate(async (s) => { const T = window.table, w = (ms) => new Promise((go) => setTimeout(go, ms)); T.begin(s); for (let i = 0; i < 400 && (T.busy || !T.keys().includes('end')); i++) await w(50); T.press('end'); for (let i = 0; i < 600 && !document.querySelector('.tb-panel:not([hidden]) .last'); i++) { T.scene.tick(0.04, false); await w(10) } return !!T.scene.seen().him }, last)
  if (!lies) throw new Error('his wreck is gone when the match is over')
  // A new fight has its own ground from its first picture on. (23 December: the page drew what was ahead in the last fight into the new one, and eight blocks of its rubble broke there, seen and heard.)
  const broke = await page.evaluate(async ([a, b]) => { const T = window.table, v = T.scene.voice, own = v.far, w = () => new Promise((go) => setTimeout(go, 300)); let n = 0; T.begin(a); await w(); v.far = (...q) => { if (q[1] === 'breaks') n++; own(...q) }; T.begin(b); await w(); v.far = own; return n }, [[20, 21, 22], [200, 201]].map((rubble) => ({ ...structuredClone(every), rubble })))
  if (broke) throw new Error(`the rubble of the last fight breaks in the new one: ${broke}`)
  // A fault in the picture or in his head never holds a match up. (23 December: a torpedo that his Destroyer let go had no place to be drawn at, and the page stood still until it was tapped.)
  const stuck = await page.evaluate(async ([s]) => { const T = window.table, sc = T.scene, own = sc.run, w = (ms) => new Promise((go) => setTimeout(go, ms)), ready = async (n) => { for (let i = 0; i < n && (T.busy || !T.keys().includes('end')); i++) await w(50); return !T.busy && T.keys().includes('end') }, out = []
    T.begin(s); if (!await ready(400)) return ['no turn begins']; sc.run = async () => { throw new Error('as if: the picture') }; T.press('end'); if (!await ready(200)) out.push('the picture failed and the turn never ended'); sc.run = own; if (T.state.turn !== s.turn + 1) out.push(`turn ${T.state.turn} after turn ${s.turn}`)
    return out }, [start(5, 'match.fullside')])
  if (stuck.length) throw new Error(stuck.join(', '))
  for (let i = errors.length; i--;) if (/as if: /.test(errors[i])) errors.splice(i, 1)
  await page.waitForTimeout(500)
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(`holds: the page opens, ${did.run} keys of a run lead to a ${did.end || 'fight'}, no error`)
} finally { await browser.close() }
