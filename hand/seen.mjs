import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const [port, game, ...rest] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const CSS = { now: '', was: '.t-held-card{filter:drop-shadow(12px 34px 13px rgb(0 0 0 / .34))} .t-held-shadow{display:none}', flat: '.t-held-shadow{display:none}', nofilter: '.t-held-card{filter:none!important}', noshadow: '.t-held-card, .t-held-card *{filter:none!important;box-shadow:none!important}', will: '.t-held{will-change:transform}', nohand: '.t-hand-card{transition:none!important;translate:none!important}', gone: '.t-held{display:none!important}', ...JSON.parse(process.env.MORE ?? '{}') }
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(5000) }
await p.evaluate(() => { const s = document.createElement('style'); s.id = 'ab'; document.head.append(s) })
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 700) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 760)); return Math.round(n / .7) })
const card = await p.evaluate(() => { const e = document.querySelector('.t-hand [data-thing], .t-board [data-can=use]'); const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
console.log(game, 'rest', await count())
await p.mouse.move(card.x, card.y); await p.mouse.down(); let on = true
;(async () => { for (let i = 0; on; i++) { await p.mouse.move(1728 * (.5 + .2 * Math.sin(i / 6)), 934 * (.5 + .15 * Math.cos(i / 6))); await wait(16) } })()
const seen = await p.evaluate(async () => { const m = {}; for (let i = 0; i < 90; i++) { await new Promise(requestAnimationFrame); for (const a of document.getAnimations()) { const e = a.effect.target, k = `${a.animationName ?? a.transitionProperty ?? "js"} on ${(e?.className ?? "").toString().slice(0,40)}${a.effect.pseudoElement ?? ""}`; m[k] = (m[k] ?? 0) + 1 } } return m }); console.log(JSON.stringify(seen, null, 1)); const muts = await p.evaluate(async () => { const m = {}; const o = new MutationObserver((l) => { for (const r of l) { const k = `${r.type} ${r.attributeName} ${(r.target.className ?? "").toString().slice(0, 40)}`; m[k] = (m[k] ?? 0) + 1 } }); o.observe(document.body, { subtree: true, childList: true, attributes: true }); await new Promise((r) => setTimeout(r, 1500)); o.disconnect(); return m }); console.log(JSON.stringify(muts, null, 1)); await b.close(); process.exit()
for (let k = 0; k < 9; k++) for (const v of rest.length ? rest : Object.keys(CSS)) { await p.evaluate((s) => { document.getElementById('ab').textContent = s }, CSS[v]); await wait(80); (got[v] ??= []).push(await count()) }
on = false; for (const [k, v] of Object.entries(got)) console.log(game, k, [...v].sort((a,b)=>a-b)[4], '|', v.join(' ')); await b.close()
