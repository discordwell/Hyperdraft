// cost.mjs PORT desk|phone: how many ms of script each picture takes, at rest and through a shot, by the CPU's own clock of the page
import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, wait = (n) => new Promise((r) => setTimeout(r, n)), base = `http://127.0.0.1:${port}`
const { page, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { window.__c = []; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => r((t) => { const a = performance.now(); f(t); window.__c.push(performance.now() - a) }) })
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'regular', seed: 9202, deck: 'deep', foe_deck: 'wolfpack' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(7000)
const say = async (what) => { const c = (await page.evaluate(() => window.__c.splice(0))).filter((x) => x > 0.05).sort((a, b) => a - b); console.log(size, what, 'pictures', c.length, 'median', c[c.length >> 1]?.toFixed(1), '90%', c[Math.floor(c.length * 0.9)]?.toFixed(1), 'worst', c.at(-1)?.toFixed(1)) }
await say('opening'); await wait(4000); await say('at rest')
const s = await page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); return a.steps.at(-1).board }, id)
const mid = (i) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, `.dp-boat[data-thing="${i}"]`)
const who = s.you.boats.find((i) => s.cards[i].name === 'Triton'), to = Object.keys(s.cards[who].aims).find((i) => i !== s.foe.flagship)
const a = await mid(who), b = await mid(to)
await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(30) }
await wait(1200); await say('held'); await page.mouse.up(); await wait(3500); await say('the shot')
await close()
