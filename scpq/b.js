const out = []
out.push(await drag('[data-thing="k18"]', '[data-place="cell/1"]')); await wait(700)
out.push(await drag('.scp-tokens', '[data-place="cell/1"]')); await wait(700)
out.push(await drag('.scp-tokens', '[data-place="cell/1"]')); await wait(900)
await page.mouse.move(870, 300); await wait(500)
await shot('b1')
await page.mouse.move(536, 470); await wait(700); await shot('b2')
return out.join() + (await problems()).join('\n')
