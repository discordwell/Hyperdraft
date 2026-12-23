await mouse(1728, 934); await start(B, 'scp', 'regular', 9, 'nightshift', 'graves'); await wait(3500); await mine()
for (const n of [2, 3, 4, 5]) { const c = await box(`.scp-hand .t-hand-card:nth-child(${n})`); await page().mouse.move(300, 300); await wait(400); await page().mouse.move(c.l + 40, c.y); await wait(900); await shot('o-hover-' + n) }
return problems().join('\n')
