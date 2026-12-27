const fs = await import('node:fs'), cards = JSON.parse(fs.readFileSync('~/lab/clankers19/cards.json', 'utf8')), out = []
for (const size of ['desk', 'phone']) {
  const page = await S.scene(size, 19001, 'forge', 'mirth', { shot: false })
  const r = await page.evaluate(async (cards) => {
    const [{ createElement: h }, { createRoot }, { flushSync }, { Here }, { Plate }, { default: game }, { hallFor }] = await Promise.all(['/node_modules/.vite/deps/react.js', '/node_modules/.vite/deps/react-dom_client.js', '/node_modules/.vite/deps/react-dom.js', '/src/table/here.ts', '/src/table/games/clankers/Crane.tsx', '/src/table/games/clankers/index.tsx', '/src/table/games/clankers/layout.ts'].map(async (p) => { const m = await import(p).catch(() => null); if (!m) throw new Error(p); return m.default && !m.createElement && !m.createRoot && !m.flushSync && !m.Here && !m.Plate && !m.hallFor && p.includes('deps') ? m.default : m }))
    const clk = document.querySelector('.clk'), box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;z-index:5000'; clk.append(box); const root = createRoot(box), rows = [], b = clk.getBoundingClientRect(), hall = hallFor(clk.clientWidth, clk.clientHeight)
    for (const c of cards) {
      const side = { programs_run: [], robots: [], machines: [], hand: [] }, board = { cards: { x: c }, you: side, foe: side, yard: [], attack: null, phase: 'building', active: 'foe' }; flushSync(() => root.render(h(Here.Provider, { value: { game, board } }, h(Plate, { hall, words: null, tells: null, eyes: 'o', shop: 'mirth', order: { id: 'x', card: c, board } }))))
      const plate = box.querySelector('.clk-plate'), p = plate.querySelector('p'); if (!p) continue
      const line = parseFloat(getComputedStyle(p).lineHeight), cut = p.scrollHeight > p.clientHeight + 2
      rows.push([c.name, c.kind, Math.round(p.scrollHeight / line * 10) / 10, cut, Math.round(plate.getBoundingClientRect().bottom - b.top), p.textContent.length])
    }
    root.unmount(); box.remove(); return rows
  }, cards)
  await page.evaluate(async (c) => {
    const [{ createElement: h }, { createRoot }, { flushSync }, { Here }, { Plate }, { default: game }, { hallFor }] = await Promise.all(['/node_modules/.vite/deps/react.js', '/node_modules/.vite/deps/react-dom_client.js', '/node_modules/.vite/deps/react-dom.js', '/src/table/here.ts', '/src/table/games/clankers/Crane.tsx', '/src/table/games/clankers/index.tsx', '/src/table/games/clankers/layout.ts'].map(async (p) => { const m = await import(p); return p.includes('deps') ? m.default : m }))
    const clk = document.querySelector('.clk'), box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;z-index:5000'; clk.append(box); const side = { programs_run: [], robots: [], machines: [], hand: [] }, board = { cards: { x: c }, you: side, foe: side, yard: [], attack: null, phase: 'building', active: 'foe' }
    flushSync(() => createRoot(box).render(h(Here.Provider, { value: { game, board } }, h(Plate, { hall: hallFor(clk.clientWidth, clk.clientHeight), words: null, tells: null, eyes: 'o', shop: 'mirth', order: { id: 'x', card: c, board } }))))
  }, cards.find((c) => c.name === 'Mass-Production Line')); await page.evaluate(() => document.querySelectorAll('.clk-plate[data-order]').forEach((e) => (e.style.position = 'absolute'))); await wait(700); await S.shot(page, `plate-${size}`, size === 'phone' ? [0, 0, 390, 300] : [500, 40, 730, 320])
  out.push(size, `${r.length} with words, cut ${r.filter((x) => x[3]).length}`, ...[2, 3, 4, 5, 6].map((n) => `${n} lines: ${r.filter((x) => Math.round(x[2]) === n).length}`), ...r.filter((x) => x[2] > 2.5).sort((a, b) => b[2] - a[2]).map((x) => x.join(' ')))
}
return out.join('\n')
