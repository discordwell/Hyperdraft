let b = await board(); const n = { 6: ['Lord Under the Fire'], 7: ['Molten Steel'], 8: ['The Grandmaster'] }[scene] ?? ['The Grandmaster']
if (n[0] === 'Molten Steel') { await drag(by(b, b.you.hand, n[0]), b.foe.hero, 2500) } else await drag(by(b, b.you.hand, n[0]), FIELD, 2500)
await shot('asked'); console.log(await last(), await box('.hs-ask, .t-choice'))
