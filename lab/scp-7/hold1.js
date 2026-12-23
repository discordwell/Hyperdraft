await fresh(390, 844); await start(B, 'scp', 'regular', 9, 'nightshift', 'graves'); await wait(3500); await mine(); await shot('o-g-390')
let c = await box('.scp-hand .t-hand-card:nth-child(4)'); await down(c.l + 20, c.y); await wait(900); await shot('o-g-390-hold'); await up(); await wait(500); await shot('o-g-390-hold2')
await mouse(1728, 934); await start(B, 'scp', 'regular', 9, 'nightshift', 'graves'); await wait(3500); await mine(); c = await box('.scp-hand .t-hand-card:nth-child(4)'); await page().mouse.move(c.l + 40, c.y); await wait(900); await shot('o-g-1728-hover')
return problems().join('\n')
