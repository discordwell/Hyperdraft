const out = []
for (const [side, w, h] of [['g', 390, 844], ['t', 390, 844], ['g', 1728, 934], ['t', 1728, 934]]) { if (w > 1000) await mouse(w, h); else await fresh(w, h)
  await start(B, 'scp', 'regular', 9, ...(side === 't' ? ['graves', 'nightshift'] : ['nightshift', 'graves'])); await wait(3500); await mine(); await shot(`h-${side}-${w}`)
  if (w < 1000) { const c = await box('.scp-hand .t-hand-card:nth-child(2)') ?? await box('.scp-hand .t-hand-card'); await tap(c.l + 20, c.y); await wait(700); await shot(`h-${side}-${w}-up`) } }
return problems().join('\n')
