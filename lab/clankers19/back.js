const out = []
for (const size of ['desk', 'phone']) for (const seed of [19010, 19011]) { const p = await S.scene(size, seed, 'ethos', 'mirth', { shot: false })
  if (size === 'desk') { await p.hover('.t-controls .t-end'); await wait(700); await S.shot(p, `${seed}-end-${size}`) }
  const s = await S.api(p); for (const m of s.moves.filter((m) => m.kind === 'send')) await S.tap(p, m.source, 500)
  await wait(500); if (size === 'desk') await p.mouse.move(5, 5); await wait(400); await S.shot(p, `${seed}-sent-${size}`)
  out.push(size + seed + ' ' + await p.evaluate(() => [...document.querySelectorAll('.clk-core .clk-sign, .clk-if')].map((e) => e.getAttribute('aria-label')).join(' | ')) + p.wrong.splice(0).join('|')) }
for (const size of ['desk', 'phone']) for (const seed of [19012, 19013]) { const p = await S.scene(size, seed, 'forge', 'mirth'); out.push(p.wrong.splice(0).join('|')) }
return out.join('\n')
