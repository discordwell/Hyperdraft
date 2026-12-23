const b = await board(); await shot('start')
for (const n of ['Last Rites', 'Coal Thrower', 'Twin Knives']) { await click(by(b, b.you.hand, n)); await shot(`${n.slice(0, 4)}-1`); await click(n === 'Twin Knives' ? FIELD : FIRE, 1000); await shot(`${n.slice(0, 4)}-2`); console.log(n, await box('.hs-ask'), '|', await last()); await page.keyboard.press('Escape'); await wait(400) }
