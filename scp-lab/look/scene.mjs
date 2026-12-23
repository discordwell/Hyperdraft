// scene.mjs <port> <size> <tag> <kinds: break,way,take,close,heat,run,open...> [name] [count] [pace]   plays through the API until such a move is there, makes it on the page and films it
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, tag, kinds, only = '', count = '1', pace = 'normal', first = '1'] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, shot, problems, close } = await open({ size })
await listenIn(page)
if (process.env.REDUCE) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(function run() { if (window.__hold) st(run, 60); else f(...a) }, t) })
await page.goto(`${base}/draft`)
const api = (path, body) => page.evaluate(async ([p, b]) => { const r = await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined); return r.json() }, [path, body])
await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, pace)
const want = kinds.split(','), guard = want.some((k) => ['close', 'heat', 'lock', 'guard'].includes(k)), out = [], seen = new Set()
const thieves = ['graves', 'wreckers', 'serpent', 'redrite'], guards = ['nightshift', 'corridor', 'blackfiles', 'secondchance'], decks = guard ? guards : thieves, foes = guard ? thieves : guards
let done = 0
for (let seed = +first; seed < 60 && done < +count; seed++) for (const deck of decks) {
  if (done >= +count) break
  const made = await api('/api/table', { game: 'scp', level: 'regular', seed, deck, foe_deck: foes[(seed + decks.indexOf(deck)) % 4] })
  if (!made.id) { out.push(JSON.stringify(made).slice(0, 200)); continue }
  const get = () => api(`/api/table/${made.id}?since=999999`)
  for (let n = 0; n < 60; n++) {
    let p = await get(); for (let i = 0; i < 200 && p.turn !== 'you' && !p.moves?.length && !p.over; i++) { await wait(120); p = await get() }
    if (p.over) break
    p = await api(`/api/table/${made.id}`); const b = p.steps.at(-1).board, moves = p.moves.filter((m) => !m.why_not), who = (m) => b.cards[m.source]?.name ?? m.label
    if (process.env.TELL) console.log(seed, deck, n, p.turn, [...new Set(moves.map((m) => m.kind))].join(' '))
    const hit = n > 3 && moves.find((m) => want.includes(m.kind) && !seen.has(who(m)) && (!only || who(m)?.includes(only)))
    if (hit) {
      const name = who(hit); if (['break', 'way'].includes(hit.kind)) seen.add(name)
      await page.goto(`${base}/play/${made.id}`); await page.waitForSelector('.scp-light[data-lit]', { timeout: 25000 }).catch(() => {}); await page.mouse.click(4, 4); await wait(+(process.env.WARM || 2600))
      const f = await film(page, `shots/${tag}-${done}`)
      const r = await page.locator(`[data-move="${hit.id}"]`).first().boundingBox().catch(() => null)
      if (['heat', 'run', 'gain', 'draw'].includes(hit.kind)) { // carried by hand
        const t = await page.locator('.scp-tokens').boundingBox(), g = hit.placement ? await page.locator(`[data-place="${hit.placement}"]`).first().boundingBox().catch(() => null) : r
        f.mark(`carry to ${hit.label}`)
        let [x, y] = [t.x + t.width / 2, t.y + t.height / 3], [gx, gy] = g ? [g.x + g.width / 2, g.y + g.height / 2] : [x, y - 200]
        await page.mouse.move(x, y); await page.mouse.down()
        for (let i = 1; i <= 18; i++) { await page.mouse.move(x + (gx - x) * i / 18, y + (gy - y) * i / 18); await wait(26) }
        await wait(700); f.mark(`let go: ${hit.label}`); await page.mouse.up()
      } else if (r) {
        const x = r.x + r.width / 2, y = r.y + r.height / 2; f.mark(`${name}: ${hit.label}`)
        if (touch) { await page.touchscreen.tap(x, y); await wait(400); await page.touchscreen.tap(x, y) } else await page.mouse.click(x, y)
      } else out.push('no button ' + name)
      if (tag.startsWith('st')) {
        await page.waitForFunction((sel) => document.querySelector(sel) && (window.__hold = true), process.env.WANTS || '.scp-scene[data-act]', { timeout: 9000 }).catch(() => out.push('no act ' + name))
        const times = process.env.AT ? process.env.AT.split(',').map(Number) : null
        const gives = /Helix/.test(name) ? 430 : /Venn|Kane/.test(name) ? 510 : 600
        for (const at of times ?? [gives - 40, gives + 40, gives + 110, gives + 180, gives + 300, gives + 520]) {
          await page.evaluate((t) => { for (const a of (document.querySelector('.scp'))?.getAnimations({ subtree: true }) ?? []) { a.pause(); a.currentTime = t } }, at)
          await shot(`${tag}-${done}/${String(at).padStart(4, '0')}`)
        }
      }
      await wait(pace === 'fast' ? 3500 : 5500); out.push(`${tag}-${done} ${name} ${hit.label} ` + JSON.stringify(await f.end())); done++
      await page.goto(`${base}/draft`); break
    }
    const rank = guard ? { lock: 0, close: 0.5, play: 1.6, door: 0.7, lay: 0.9, heat: 2, gain: 3, draw: 3.2, leave: 4, use: 3, pick: 1, end_turn: 9 } : { break: 0, way: 0, take: 2, open: 1, pick: 1, drop: 1, play: 2, use: 3, run: 2.6, gain: 3.2, draw: 3.4, back: 8, end_turn: 9 }
    const crew = (m) => m.kind === 'play' && b.cards[m.source]?.kind === 'crew' ? -1 : 0
    const m = [...moves].sort((x, y) => (rank[x.kind] ?? 5) + crew(x) + ((n * 7 + x.id.length * 3) % 5) / 10 - (rank[y.kind] ?? 5) - crew(y) - ((n * 7 + y.id.length * 3) % 5) / 10)[0]
    await api(`/api/table/${made.id}/move`, { move: m.id, at: p.last })
  }
}
console.log(out.join('\n')); console.log([...new Set(await problems())].slice(0, 8).join('\n')); await close()
