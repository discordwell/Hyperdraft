// node hand.mjs <port> <game> [WxH] cmd...   One sitting with a finger. State between sittings: ./state-<game>.json (match id + localStorage).
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
let [, , port, game, ...cmds] = process.argv
let W = 390, H = 844; if (/^\d+x\d+$/.test(cmds[0])) [W, H] = cmds.shift().split('x').map(Number)
const base = `http://127.0.0.1:${port}`, f = `./state-${process.env.ST ?? game}.json`, st = existsSync(f) ? JSON.parse(readFileSync(f)) : {}
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), dir = `./shots`; mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, storageState: st.storage })
const page = await context.newPage(), cdp = await context.newCDPSession(page)
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 200))); page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 200)))
page.on('request', (r) => { if (/\/move$/.test(r.url())) !page.quiet && console.log('   >>> MOVE SENT', r.postData().slice(0, 160)) })
let id = st.id, fx = 0, fy = 0
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 11, radiusY: 11 }] })
const things = () => page.evaluate(() => [...document.querySelectorAll('[data-thing]:not([data-ghost]), button, [data-place]')].map((e) => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? `${e.dataset.thing ? 'T ' + e.dataset.thing : e.dataset.place ? 'P ' + e.dataset.place : 'B'} "${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 60)}" ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` : null }).filter(Boolean).join('\n'))
const small = () => page.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const seen = new Set()
  while (w.nextNode()) { const n = w.currentNode, t = n.textContent.trim(); if (!t) continue; const e = n.parentElement, cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue
    const b = e.getBoundingClientRect(), k = e.offsetWidth ? b.width / e.offsetWidth : 1, px = parseFloat(cs.fontSize) * k; if (px < 12) { const s = `${px.toFixed(1)}px .${String(e.className?.baseVal ?? e.className).split(' ')[0]} "${t.slice(0, 40)}" ${Math.round(r.left)},${Math.round(r.top)}`; if (!seen.has(s)) { seen.add(s); o.push(s) } } }
  for (const b of document.querySelectorAll('button, a, [role=button]')) { const r = b.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && (r.width < 40 || r.height < 40)) o.push(`button ${Math.round(r.width)}x${Math.round(r.height)} "${(b.getAttribute('aria-label') ?? b.textContent).trim().slice(0, 30)}" ${Math.round(r.left)},${Math.round(r.top)}`) }
  o.push(`page ${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight} in ${innerWidth}x${innerHeight}`); return o.join('\n') })
const xy = async (s) => { if (/^-?[\d.]+,-?[\d.]+$/.test(s)) return s.split(',').map(Number)
  const p = await page.evaluate((s) => { const all = [...document.querySelectorAll('[data-thing]:not([data-ghost]), button, a, [data-place]')].filter((e) => e.getBoundingClientRect().width); const e = all.find((e) => e.dataset.thing === s || e.dataset.place === s) ?? all.find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(s)) ?? all.find((e) => e.textContent.includes(s)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, s); if (!p) console.log(`   (nothing called ${s})`); return p }
if (!/^(new|go):/.test(cmds[0]) && st.url) { await page.goto(st.url); await wait(3000) }
else if (!/^(new|go):/.test(cmds[0]) && id) { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }).catch(() => {}); await wait(2500) }
for (const c of cmds) { const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), a = i < 0 ? '' : c.slice(i + 1)
  try {
    if (k === 'new') { await page.goto(`${base}/draft/${game}`); const m = JSON.parse(a || '{}'); id = await page.evaluate(async (m) => (localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])), localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ depths: null })), await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game, level: 'regular', seed: 7, ...m }); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2500) }
    else if (k === 'go') { await page.goto(base + a); await wait(2500) }
    else if (k === 'tap') { const p = await xy(a); if (p) { await touch('touchStart', ...p); await wait(60); await touch('touchEnd') } await wait(350) }
    else if (k === 'down') { const p = await xy(a); if (p) { [fx, fy] = p; await touch('touchStart', fx, fy) } await wait(120) }
    else if (k === 'move') { const p = await xy(a); if (p) { const [sx, sy] = [fx, fy]; for (let j = 1; j <= 12; j++) { fx = sx + (p[0] - sx) * j / 12; fy = sy + (p[1] - sy) * j / 12; await touch('touchMove', fx, fy); await wait(16) } } await wait(300) }
    else if (k === 'up') { await touch('touchEnd'); await wait(350) }
    else if (k === 'swipe') { const [p, q] = a.split('>').map((s) => s.split(',').map(Number)); await touch('touchStart', ...p); for (let j = 1; j <= 10; j++) { await touch('touchMove', p[0] + (q[0] - p[0]) * j / 10, p[1] + (q[1] - p[1]) * j / 10); await wait(16) } await touch('touchEnd'); await wait(600) }
    else if (k === 'wait') await wait(+a)
    else if (k === 'mine') { for (let j = 0; j < 200; j++) { if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) { await wait(300); if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) break } await wait(150) } }
    else if (k === 'shot') { await page.screenshot({ path: `${dir}/${a}.png` }) }
    else if (k === 'burst') { const [n, name] = a.split(','); for (let j = 0; j < +n; j++) await page.screenshot({ path: `${dir}/${name}-${String(j).padStart(2, '0')}.png` }) }
    else if (k === 'things') console.log(await things())
    else if (k === 'small') console.log(await small())
    else if (k === 'moves') console.log(await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return `turn ${p.turn} over ${JSON.stringify(p.over)}\n` + p.moves.map((m) => `${m.kind} | ${m.label} | src ${m.source} | tg ${m.targets} | pl ${m.placement}${m.why_not ? ' | NOT ' + m.why_not : ''}`).join('\n') }, id))
    else if (k === 'auto' || k === 'build') { page.quiet = true; const said = await page.evaluate(async ([i, n, calm]) => { const out = []; let same = 0; for (let j = 0; j < n * 6 && out.length < n; j++) { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); if (p.over) { out.push('OVER ' + JSON.stringify(p.over)); break } const ms = p.moves.filter((m) => !m.why_not && !/^(stop|hold|mana|toss)$/.test(m.kind)); if (p.turn !== 'you' || !ms.length) { await new Promise((r) => setTimeout(r, 300)); continue }
      const rank = (m) => (/^(keep|fight)$/.test(m.kind) ? 0 : /^(home|unguard|block|unblock|back|repay)$/.test(m.kind) ? 12 : /attack|strike|guard|fight|raid|send/.test(m.kind) ? (calm ? 10 : 6) : /pass|end|done|mulligan|concede|go/.test(m.kind) ? 9 : 2) + Math.random(); const m = ms.sort((a, b) => rank(a) - rank(b))[0]
      const r = await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m.id, at: p.last }) }); out.push((r.ok ? '' : 'X' + r.status + ' ') + m.label) } return out.join(' | ') }, [id, +a, k === 'build']); page.quiet = false; console.log(said); await page.reload(); await page.waitForSelector('.t-play', { timeout: 20000 }).catch(() => {}); await wait(2500) }
    else if (k === 'url') console.log(page.url())
    else if (k === 'eval') console.log(await page.evaluate(a))
    const m = /\/play\/([\w-]+)/.exec(page.url()); if (m) id = m[1]
  } catch (e) { console.log(`!! ${c}: ${String(e).slice(0, 200)}`) }
}
writeFileSync(f, JSON.stringify({ id, url: game === 'draft' ? page.url() : undefined, storage: await context.storageState() })); await browser.close()
