await start({ deck: 'blackfiles', foe_deck: 'graves', level: 'regular', seed: 2 }, 'fast'); await idle(); await wait(1500); await shot('m-hand2'); 
const p = await page_(); for (const m of p.moves) if (/Night Desk before cell 2|Theater before cell 2/.test(m.label)) { await move(m.id); break }
await page.reload(); await idle(); await wait(1200)
await shot('m-hand2b'); return 'ok'
