// acts.mjs <port> <size> <tag> [only]   every crew member's own way past a door: played through the API until they stand before one, then made on the page
import { open } from '~/tools/browse.mjs'
const [, , port, size, tag, only] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, shot, problems, close } = await open({ size })
await page.goto(`${base}/draft`)
const api = (path, body) => page.evaluate(async ([p, b]) => { const r = await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined); return r.json() }, [path, body])
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify('normal')) })
const seen = new Set(), out = []
const decks = ['graves', 'wreckers', 'serpent', 'redrite'], foes = ['nightshift', 'corridor', 'blackfiles', 'secondchance']

for (let seed = 1; seed < 40 && seen.size < +(process.argv[6] ?? 11); seed++) for (const deck of decks) { if (seen.size >= +(process.argv[6] ?? 11)) break;
  const made = await api('/api/table', { game: 'scp', level: 'regular', seed, deck, foe_deck: foes[(seed + decks.indexOf(deck)) % 4] })
  if (!made.id) { out.push(JSON.stringify(made).slice(0, 200)); continue }
  const get = () => api(`/api/table/${made.id}?since=999999`)
  for (let n = 0; n < 60; n++) {
    let p = await get(); for (let i = 0; i < 60 && p.turn !== 'you' && !p.over; i++) { await wait(150); p = await get() }
    if (p.over) break
    p = await api(`/api/table/${made.id}`); const b = p.steps.at(-1).board, moves = p.moves.filter((m) => !m.why_not), who = (m) => b.cards[m.source]?.name
    const hit = moves.find((m) => (m.kind === 'break' || m.kind === 'way') && !seen.has(who(m)) && (!only || who(m)?.includes(only)))
    if (hit) {
      const name = who(hit); seen.add(name)
      await page.goto(`${base}/play/${made.id}`); await page.waitForSelector(`[data-move="${hit.id}"]`, { timeout: 25000 }).catch(() => out.push('no button ' + name)); await wait(1500)
      const r = await page.locator(`[data-move="${hit.id}"]`).boundingBox().catch(() => null); if (!r) break
      const x = r.x + r.width / 2, y = r.y + r.height / 2, slug = name.toLowerCase().replace(/[^a-z]+/g, '-')
      if (touch) { await page.touchscreen.tap(x, y); await wait(400); await page.touchscreen.tap(x, y) } else await page.mouse.click(x, y)
      await page.waitForSelector('.scp-scene[data-act]', { timeout: 6000 }).catch(() => out.push('no act ' + name))
      const gives = /Helix/.test(name) ? 430 : /Venn|Kane/.test(name) ? 510 : 600
      for (const at of [gives - 40, gives + 40, gives + 110, gives + 180, gives + 300, gives + 520]) {
        await page.evaluate((t) => { for (const a of document.querySelector('.scp-scene')?.getAnimations({ subtree: true }) ?? []) { a.pause(); a.currentTime = t } }, at); await shot(`${tag}-${slug}-${String(at).padStart(4, '0')}`); out.push(`${tag}-${slug}-${at} ${hit.label}`)
      }
      await page.goto(`${base}/draft`); break
    }
    const rank = { break: 0, way: 0, take: 2, open: 1, pick: 1, drop: 1, play: 2, use: 3, run: 2.6, gain: 3.2, draw: 3.4, back: 8, end_turn: 9 }
    const crew = (m) => m.kind === 'play' && b.cards[m.source]?.kind === 'crew' ? -1 : 0
    const m = [...moves].sort((x, y) => (rank[x.kind] ?? 5) + crew(x) + ((n * 7 + x.id.length * 3) % 5) / 10 - (rank[y.kind] ?? 5) - crew(y) - ((n * 7 + y.id.length * 3) % 5) / 10)[0]
    await api(`/api/table/${made.id}/move`, { move: m.id, at: p.last })
  }
}
console.log(out.join('\n')); console.log([...new Set(await problems())].slice(0,8).join('\n')); await close()
