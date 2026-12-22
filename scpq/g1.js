page.setDefaultTimeout(40000)
await start({ level: 'hard', seed: 21, deck: 'graves', foe_deck: 'secondchance' }); const r = await idle(); await shot('g1'); return r + '\n' + await st()
