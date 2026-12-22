page.setDefaultTimeout(40000)
await start({ level: 'hard', seed: 41, deck: 'graves', foe_deck: 'nightshift' }); await idle()
return ctx.id + '\n' + await st()
