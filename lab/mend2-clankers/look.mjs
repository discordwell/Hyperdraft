// node look.mjs <port> <desk|phone> <tag> <scene,...>
import { open } from '~/tools/browse.mjs'
const [, , port, size, tag, names] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const S = { swing: [9001, 'forge', 'ethos'], block: [9002, 'mirth', 'bulwark'], sprinkler: [9003, 'mirth', 'bulwark'], swung: [9004, 'ethos', 'forge'] }
const { page, shot, problems, close } = await open({ size, delay: 30, dir: `./shots` })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const at = (t) => page.evaluate((i) => { const r = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * 0.55 } }, t)
const point = async (t) => { const p = await at(t); if (!p) return console.log('  nothing at', t); if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.move(p.x, p.y); await wait(900) }
const signs = () => page.evaluate(() => [...document.querySelectorAll('.t-board [role=img][aria-label*="would be"]')].map((e) => `${e.closest('[data-thing]')?.getAttribute('aria-label') ?? '?'}: ${e.getAttribute('aria-label')}`).concat([...document.querySelectorAll('.clk-if')].map((e) => 'word: ' + e.textContent)).join(' | '))
const log = async () => { await page.locator('.t-strip button[aria-label], .t-strip button').first().click().catch(() => {}); await wait(700); return page.evaluate(() => [...document.querySelectorAll('[role=dialog] li, .t-log li')].map((e) => e.innerText.replace(/\n/g, ' / ')).slice(-5).join('\n    ')) }
for (const key of names.split(',')) {
  const [seed, deck, foe_deck] = S[key], { id } = await api('/api/table', { game: 'clankers', level: 'hard', deck, foe_deck, seed })
  let p = await api(`/api/table/${id}?since=-1&wait=5`), b = p.steps.at(-1).board
  const go = async (find) => { for (let i = 0; i < 40 && p.turn !== 'you'; i++) p = await api(`/api/table/${id}?since=${p.last}&wait=2`); const m = p.moves.find((x) => !x.why_not && find(x)); if (!m) return console.log('  no such move', p.moves.map((x) => x.label).join('; ')); await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); p = await api(`/api/table/${id}?since=-1&wait=1`); b = p.steps.at(-1).board; return m }
  const show = async (n) => { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot(`${tag}-${key}-${size}-${n}`); console.log(`${key} ${n}:`, await signs()) }
  const again = async (n) => { await shot(`${tag}-${key}-${size}-${n}`); console.log(`${key} ${n}:`, await signs()) }
  if (key === 'swing') {
    await go((m) => /Big Swing.*Smelter/.test(m.label)); await show(1)
    const m = p.moves.find((x) => /Loop Engine/.test(x.label)); await point(m.targets[0]); await again(2)
    if (!touch) { const c = p.moves.find((x) => /workshop/.test(x.label)); await point(c.targets[0]); await again(3) }
    const had = b.foe.workshop; await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); await wait(500); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await again(4); console.log('  workshop', had, '->', (await api(`/api/table/${id}?since=0`)).steps.at(-1).board.foe.workshop); console.log('   ', await log()); await shot(`${tag}-${key}-${size}-5`)
  }
  if (key === 'block') {
    await show(1); await go((m) => m.kind === 'block' && /Counterweight.*Tinkerling/.test(m.label)); await show(2); await page.locator('.t-end').first().click(); await wait(9000); await again(3)
    const all = (await api(`/api/table/${id}?since=0`)).steps; console.log('  workshop by step:', all.map((s) => `${s.kind} ${s.board.you.workshop}`).join(', '))
  }
  if (key === 'sprinkler') { await show(1); await go((m) => m.kind === 'send_all'); await show(2); await page.locator('.t-end').first().click(); await wait(6000); await again(3); console.log('   ', await log()); await shot(`${tag}-${key}-${size}-4`) }
  if (key === 'swung') { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(9000); await again(1); console.log('   ', await log()); await shot(`${tag}-${key}-${size}-2`) }
  for (const x of await problems()) console.log('  !', x)
}
await close()
