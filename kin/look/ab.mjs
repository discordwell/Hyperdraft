import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'desk', delay: 60 })
await page.goto('http://127.0.0.1:8291/draft/kindling', { waitUntil: 'commit' }); await page.waitForSelector('.t-table')
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kindling', level: 'regular', seed: 21, deck: 'storm', foe_deck: 'orchard' }) })).json()).id })
const mv = (k) => page.evaluate(async ([id, k]) => { const p = await (await fetch(`/api/table/${id}?since=0`)).json(); const m = p.moves.find((m) => !m.why_not && m.kind === k && (k !== 'open' || /Sizzle|Bookdrop|Windup/.test(m.label))); await fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m.id, at: p.last }) }) }, [id, k])
await mv('open'); await page.goto(`http://127.0.0.1:8291/play/${id}`); await page.waitForSelector('.kin-wants'); await wait(5000)
const fps = () => page.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 2500 ? requestAnimationFrame(f) : r(Math.round(n / 2.5)) }; requestAnimationFrame(f) }))
const css = { now: 'x{}', wantsLow: '.kin-wants{z-index:auto!important}', wantsStill: '.kin-wants,.kin-form{animation:none!important}', noFlames: '.kin-flame{animation:none!important}', noBreath: '.kin-paper{animation:none!important}', still: '.kin *{animation:none!important}' }
const got = {}
for (let round = 0; round < 3; round++) for (const [k, v] of Object.entries(css)) { const h = await page.addStyleTag({ content: v }); await wait(300); (got[k] ??= []).push(await fps()); await h.evaluate((e) => e.remove()) }
console.log(got); await close()
