page.setDefaultTimeout(40000)
let got = null
for (let seed = 1; seed < 40 && !got; seed++) { await start({ level: 'regular', seed, deck: 'nightshift', foe_deck: 'wreckers' }, 'fast'); const p = await page_(); got = p.moves.find((m) => m.label === 'The Midnight Directive' && !m.why_not) }
await idle(); await move(got.id); await wait(500); await move('end'); await wait(1500)
for (let i = 0; i < 40; i++) { const r = await idle(); const p = await page_(); if (p.over) break; if (p.moves.some((m) => m.kind === 'gain')) break; await move((p.moves.find((m) => m.kind === 'leave') ?? p.moves.find((m) => !m.why_not)).id); await wait(300) }
await wait(1500); await shot('d1'); return (await st()).split('\n').slice(0, 3).join('\n')
