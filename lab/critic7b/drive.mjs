// node drive.mjs <port> <base> <desk|phone>: keeps one page; POST js, evaluated with everything below
import http from 'node:http'; import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs'
const D = '~/lab/critic7b/shots', [, , PORT, B, SIZE = 'desk'] = process.argv, touch = SIZE === 'phone'
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const [W, H] = touch ? [390, 844] : [1728, 934]
const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 })
await context.addInitScript(() => { const all = ['yugioh', 'minecraft', 'pokemon', 'mtg', 'draft', 'kindling']; try { if (!window.name.includes('intro')) { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify(Object.fromEntries(all.map((g) => [g, null])))); localStorage.setItem('hyperdraft:table:pace', '"fast"') } } catch {} })
const page = await context.newPage(), cdp = await context.newCDPSession(page), wrong = []
page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let G = 'x', ID = null
const shot = async (n, clip) => { mkdirSync(`${D}/${G}`, { recursive: true }); await page.screenshot({ path: `${D}/${G}/${n}.png`, ...(clip ? { clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } } : {}) }); return n }
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
const fdown = (x, y) => T('touchStart', [{ x, y, radiusX: 11, radiusY: 11 }]), fmove = (x, y) => T('touchMove', [{ x, y, radiusX: 11, radiusY: 11 }]), fup = () => T('touchEnd', [])
const tap = async (x, y) => { if (touch) { await fdown(x, y); await wait(60); await fup() } else await page.mouse.click(x, y) }
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json(), [path, body])
const start = async (game, { level = 'regular', seed = 7, deck, foe } = {}) => {
  G = game; await page.goto(`${B}/draft/${game}`)
  await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
  ID = (await api('/api/table', { game, level, seed, ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })).id
  await page.goto(`${B}/play/${ID}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(800); return ID }
const go = async (id, game) => { G = game; ID = id; await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play'); await wait(800) }
const state = () => api(`/api/table/${ID}?since=999999`)
const moves = async () => (await state()).moves.map((m) => `${m.id} | ${m.kind} | ${m.label} | src=${m.source} place=${m.placement} to=${m.targets}${m.why_not ? ' NOT: ' + m.why_not : ''}`).join('\n')
const send = async (move) => { const s = await state(); const r = await api(`/api/table/${ID}/move`, { move, at: s.last }); return r }
const ready = async (ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await state(); if (s.over) return s; if (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')))) { await wait(250); return s } await wait(200) } return null }
// what stands in words and numbers on the page now, top to bottom
const texts = () => page.evaluate(() => { const out = [], w = document.createTreeWalker(document.querySelector('.t-table') ?? document.body, NodeFilter.SHOW_TEXT); let n
  while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; let o = 1; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden') o = 0 } if (o < 0.1) continue
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue
    out.push(`${Math.round(r.left)},${Math.round(r.top)} ${String(e.closest('[class]')?.className?.baseVal ?? e.closest('[class]')?.className).split(' ')[0]}: ${t.slice(0, 140)}`) } return out.join('\n') })
const read = () => page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => { const r = e.getBoundingClientRect(); return { text: [...e.querySelectorAll('.t-read-words')].map((w) => w.innerText.replace(/\s*\n+\s*/g, ' / ')).join(' || ') || (e.querySelector('.t-read-face') ? '(the card, large) ' + e.querySelector('.t-read-face').innerText.replace(/\s*\n+\s*/g, ' / ') : ''), box: [r.left, r.top, r.width, r.height].map(Math.round) } })[0] ?? null)
// every candidate for a sign: small elements that draw something
const cands = () => page.evaluate(() => { const out = [], seen = new Set(), root = document.querySelector('.t-table') ?? document.body
  for (const e of root.querySelectorAll('*')) { const cs = getComputedStyle(e); if (e.closest('.t-read,.t-log')) continue
    const r = e.getBoundingClientRect(); if (r.width < 7 || r.height < 7 || r.width * r.height > 45000) continue
    const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()), says = e.dataset?.say || e.getAttribute('title') || e.getAttribute('aria-label')
    const draws = e.tagName === 'svg' || e.tagName === 'IMG' || e.tagName === 'CANVAS' || /url\(/.test(cs.backgroundImage + cs.maskImage)
    if (!(own || says || draws) || (e.closest('svg') && e.tagName !== 'svg')) continue
    let o = 1; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden') o = 0 } if (o < 0.15) continue
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) continue
    const k = `${Math.round(x / 5)},${Math.round(y / 5)}`; if (seen.has(k)) continue; seen.add(k)
    out.push({ x, y, w: Math.round(r.width), h: Math.round(r.height), cls: `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 2).join('.')}`, text: (e.innerText ?? e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40), says: String(says ?? '').slice(0, 60), on: e.closest('[data-thing]')?.getAttribute('aria-label')?.slice(0, 40) ?? '' }) }
  return out })
// points at every one of them (or holds a finger) and says what is told
const tour = async ({ max = 400, filter = '' } = {}) => { const list = (await cands()).filter((c) => (!touch || !/^a\.|t-end/.test(c.cls)) && (!filter || new RegExp(filter).test(c.cls + c.text + c.says))), out = []
  for (const c of list.slice(0, max)) { let t = Date.now(), r = null
    if (touch) { await fdown(c.x, c.y); await wait(620); r = await read(); await fup(); if (r) { await wait(60); await page.keyboard.press('Escape'); await wait(120) } else { await wait(80); await page.keyboard.press('Escape') } }
    else { await page.mouse.move(c.x - 1, c.y - 1); await wait(20); await page.mouse.move(c.x, c.y); while (Date.now() - t < 900 && !(r = await read())) await wait(40) }
    const ms = Date.now() - t, over = r && r.box[0] < c.x + c.w / 2 - 3 && r.box[0] + r.box[2] > c.x - c.w / 2 + 3 && r.box[1] < c.y + c.h / 2 - 3 && r.box[1] + r.box[3] > c.y - c.h / 2 + 3
    const grey = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[title]')?.getAttribute('title') ?? '', [c.x, c.y])
    out.push(`${c.x},${c.y} ${c.w}x${c.h} ${c.cls} "${c.text}"${c.on ? ` on<${c.on}>` : ''} -> ${r ? `${ms}ms${over ? ' LIES-OVER' : ''} ${r.text.slice(0, 420)}` : 'NOTHING'}${grey ? ` GREY:"${grey}"` : ''}`)
    if (!touch) { await page.mouse.move(3, 60); await wait(60) } }
  return out.join('\n') }
const hold = async (x, y, name) => { if (touch) { await fdown(x, y); await wait(650) } else { await page.mouse.move(x - 2, y); await page.mouse.move(x, y); await wait(700) } const r = await read(); if (name) await shot(name); if (touch) await fup(); return r }
const things = () => page.evaluate(() => [...document.querySelectorAll('.t-board [data-thing],.t-board [data-place],button')].map((e) => { const r = e.getBoundingClientRect(); return r.width ? `${e.dataset.thing ? 'T:' + e.dataset.thing : e.dataset.place ? 'P:' + e.dataset.place : 'B'} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 60).replace(/\s+/g, ' ')}` : null }).filter(Boolean).join('\n'))
const spot = (sel) => page.evaluate((s) => { const all = [...document.querySelectorAll(`.t-board [data-thing]:not([data-ghost]), .t-board [data-place]`)], e = all.find((x) => x.dataset.thing === s) ?? all.find((x) => x.dataset.place === s); if (!e) return null; let r = e.getBoundingClientRect(); if (!r.width) return null; for (const [a, b] of [[.5, .5], [.3, .5], [.15, .4], [.5, .15], [.15, .7], [.85, .5], [.1, .2], [.5, .85]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing],[data-place]') === e) return [x, y] } return [r.left + r.width / 2, r.top + r.height / 2] }, sel)
// takes a card up and holds it over a goal ([x,y], a thing or a place); picture; then lets go (drop) or carries it home
const aim = async (src, goal, name) => { const a = Array.isArray(src) ? src : await spot(src); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(a[0], a[1] - 30, { steps: 4 }); await wait(150); const g = goal === undefined ? [W / 2, H * 0.45] : Array.isArray(goal) ? goal : await spot(goal); if (!g) { await page.mouse.up(); await page.keyboard.press('Escape'); return 'no goal' } await page.mouse.move(g[0], g[1], { steps: 10 }); await wait(700); const t = await texts(); if (name) await shot(name); return t }
const drop = async (name, ms = 2500) => { await page.mouse.up(); await wait(ms); if (name) await shot(name); return texts() }
const back = async () => { await page.keyboard.press('Escape'); await wait(80); await page.mouse.up(); await wait(400) }
// n moves over the server, unaimed: so that a table fills
const auto = async (n, stop = () => false, avoid = /$^/) => { const said = []; for (let i = 0; i < n; i++) { let s; for (let k = 0; k < 300; k++) { s = await state(); if (s.over || s.turn === 'you') break; await wait(200) } if (s.over) { said.push('OVER ' + JSON.stringify(s.over)); break }
  const ms = s.moves.filter((m) => !m.why_not); if (stop(s, ms)) break; const rank = (m) => (avoid.test(m.label) ? 20 : m.kind === 'attack' ? 0 : /^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((i * 7 + m.id.length * 3) % 5) / 5
  const m = [...ms].sort((a, b) => rank(a) - rank(b))[0]; if (!m) { said.push('no moves'); break } said.push(m.label); await send(m.id) } await go(ID, G); await ready(); return said.join(' ; ') }
const lines = async () => (await texts()).split('\n')
const strip = (l) => l.replace(/^-?\d+,-?\d+ /, '')
const diff = (a, b) => { const key = (l) => { const m = /^(-?\d+),(-?\d+) (.*)$/.exec(l); return m ? [+m[1], +m[2], m[3]] : [0, 0, l] }; const A = a.map(key), B = b.map(key); const gone = A.filter((x) => !B.some((y) => y[2] === x[2] && Math.hypot(x[0] - y[0], x[1] - y[1]) < 26)), come = B.filter((x) => !A.some((y) => y[2] === x[2] && Math.hypot(x[0] - y[0], x[1] - y[1]) < 26)); return 'was: ' + gone.map((x) => `${x[2]}@${x[0]},${x[1]}`).join(' ; ') + '\n is: ' + come.map((x) => `${x[2]}@${x[0]},${x[1]}`).join(' ; ') }
// makes one move by hand: what the page promises while aimed, and what it says when all is over
const does = async (id, name, { peek = true } = {}) => { await ready(); const s0 = await state(), m = s0.moves.find((x) => x.id === id) ?? s0.moves.find((x) => x.label.startsWith(id)); if (!m) return 'no such move ' + id
  await page.mouse.move(3, 60); await wait(200); const a = await lines(); let out = `## ${m.label}\n`, b
  const goals = [...(m.placement && m.kind !== 'mana' ? [m.placement] : []), ...m.targets]
  const own = page.locator(`[data-own-touch][aria-label="${m.label.replace(/["\\\\]/g, '\\\\$&')}"]`).filter({ visible: true })
  if (await own.count()) { const r = await own.first().boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await wait(800); b = await lines(); await shot(name + '-a'); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(350); for (const t of goals) { if ((await state()).last !== s0.last) break; const h = await spot(t); if (!h) continue; await page.mouse.move(h[0], h[1], { steps: 6 }); await wait(700); b = await lines(); await shot(name + '-b'); await page.mouse.click(...h); await wait(300) }
    if ((await state()).last === s0.last) { await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(300) } }
  const src = !(await own.count()) && (await state()).last === s0.last && m.source && await spot(m.source)
  if (b) {} else if (src) { await page.mouse.move(...src); await page.mouse.down(); await page.mouse.move(src[0], src[1] - 40, { steps: 4 }); await wait(350); let g = goals.length ? await spot(goals[0]) : [W / 2, H * 0.47]; if (!g) { out += `(no place on the page for ${goals[0]})\n`; g = [W / 2, H * 0.47] }
    await page.mouse.move(g[0], g[1], { steps: 10 }); await wait(750); b = await lines(); await shot(name + '-a'); await page.mouse.up(); await wait(350)
    for (const t of goals.slice(1)) { if ((await state()).last !== s0.last) break; const h = await spot(t); if (!h) { out += `(no place for ${t})\n`; continue } await page.mouse.move(h[0], h[1], { steps: 6 }); await wait(700); b = await lines(); await shot(name + '-b'); await page.mouse.click(...h); await wait(300) }
  } else if (!m.source && goals.length) { for (const t of goals) { const h = await spot(t); if (!h) continue; await page.mouse.move(...h, { steps: 6 }); await wait(700); b = await lines(); await shot(name + '-a'); await page.mouse.click(...h); await wait(300) } }
  else { let e = page.locator(`[data-move=${JSON.stringify(m.id)}]`).filter({ visible: true }); if (!(await e.count())) e = /end|pass|done/.test(m.kind) ? page.locator('.t-controls .t-end') : page.locator('.t-board button, .t-choice-one').filter({ hasText: m.label.split(' →')[0] }); if (await e.count()) { await e.first().hover({ timeout: 2000 }).catch(() => {}); await wait(750); b = await lines(); await shot(name + '-a'); await e.first().click({ timeout: 3000 }).catch((x) => { out += '(click refused)\n' }) } else out += '(no button)\n' }
  if (b) out += 'PROMISE ' + diff(a, b) + '\n'
  await wait(600); if ((await state()).last === s0.last) { const n = page.locator('.t-choice-one').filter({ visible: true }); if (await n.count()) out += `(asks first: ${(await n.allInnerTexts()).join(' | ').replace(/\s+/g, ' ')})\n`; await shot(name + '-stuck'); out += '(not made by hand; sent over the server)\n'; await page.keyboard.press('Escape'); await send(m.id); await go(ID, G) }
  await ready(); await wait(700); await page.mouse.move(3, 60); await wait(300); const c = await lines(), s1 = await api(`/api/table/${ID}?since=${s0.last}`); await shot(name + '-z')
  return out + 'AFTER ' + diff(a, c) + '\nLOG ' + (s1.steps ?? []).map((x) => x.label ?? x.kind).join(' ; ') + (s1.over ? ' OVER ' + JSON.stringify(s1.over) : '') }
// plays n moves by hand, a kind and card not seen yet first
const seenKinds = new Map()
const run = async (n, tag, { avoid = /$^/, first = /$^/ } = {}) => { const out = []; for (let i = 0; i < n; i++) { const s = await ready(); if (!s) { out.push('the turn never came back'); break } if (s.over) { out.push('OVER ' + JSON.stringify(s.over)); await shot(tag + '-end'); break }
  const ms = s.moves.filter((m) => !m.why_not && !avoid.test(m.label)), used = (m) => (seenKinds.get(m.kind) ?? 0) + (seenKinds.get(m.label) ?? 0) * 2
  const rank = (m) => (first.test(m.label) ? -9 : 0) + (/^toss|^stop|^hold|^swap|put_back|mulligan|^no$/.test(m.kind) ? 60 : /end|pass|done|keep/.test(m.kind) ? 40 : m.kind === 'set' ? 12 : 0) + used(m) * 2 + (/attack|play|cast|answer/.test(m.kind) ? 0 : 1)
  const m = [...(ms.length ? ms : s.moves)].sort((a, b) => rank(a) - rank(b))[0]; if (!m) { out.push('nothing to do'); break }
  seenKinds.set(m.kind, (seenKinds.get(m.kind) ?? 0) + 1); seenKinds.set(m.label, (seenKinds.get(m.label) ?? 0) + 1)
  out.push(`[${tag}${String(i).padStart(2, '0')}] ` + await does(m.id, tag + String(i).padStart(2, '0'))) } return out.join('\n') }
const problems = () => wrong.splice(0)
const A = Object.getPrototypeOf(async () => {}).constructor
http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c;  if (b.trim() === 'QUIT') { s.end('bye\n'); await browser.close(); process.exit(0) } const env = { page, B, W, H, shot, wait, tap, fdown, fmove, fup, api, start, go, state, moves, send, ready, texts, read, cands, tour, hold, things, spot, aim, drop, back, auto, run, does, lines, diff, problems, get G() { return G }, get ID() { return ID } }
  try { const r = await new A(...Object.keys(env), b)(...Object.values(env)); const txt = (typeof r === 'string' ? r : JSON.stringify(r ?? 'ok')) + '\n'; writeFileSync(`/tmp/c7b-last-${SIZE}.txt`, txt); s.end(txt) } catch (e) { s.end('ERR ' + e.message.slice(0, 500) + '\n') } }).listen(+PORT)
