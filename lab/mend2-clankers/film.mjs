import { open } from '~/tools/browse.mjs'
const [, , port] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, shot, problems, close } = await open({ size: 'desk', delay: 30, dir: './shots' })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])))
const { id } = await api('/api/table', { game: 'clankers', level: 'hard', deck: 'forge', foe_deck: 'ethos', seed: 9001 })
let p = await api(`/api/table/${id}?since=-1&wait=1`); await api(`/api/table/${id}/move`, { move: p.moves.find((m) => /Big Swing.*Smelter/.test(m.label)).id, at: p.last }); p = await api(`/api/table/${id}?since=-1&wait=1`)
await page.goto(`${base}/play/${id}`); await wait(3000)
const t = p.moves.find((m) => /Loop Engine/.test(m.label)).targets[0], r = await page.evaluate((i) => { const b = [...document.querySelectorAll('[data-thing]')].find((x) => x.dataset.thing === i).getBoundingClientRect(); return [b.left + b.width / 2, b.top + 40] }, t)
await page.mouse.click(...r); await wait(500); await page.mouse.click(...r); for (let i = 0; i < 9; i++) { await wait(330); await shot(`film-${i}`) }
const s = (await api(`/api/table/${id}?since=0`)).steps.at(-1); console.log(s.kind, JSON.stringify(s.beats).slice(0, 700), s.board.foe.workshop); console.log(await problems()); await close()
