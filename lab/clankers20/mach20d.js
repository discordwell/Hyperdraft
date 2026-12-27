for (const seed of [20003]) { const page = await S.scene('phone', seed, 'bulwark', 'mirth', { ms: 2500, shot: false }); await S.shot(page, `md-${seed}-phone`, [0, 60, 390, 420]) }
for (const id of ['c2000000b4560045', 'c2000000f35a0094']) { const page = await S.page('phone'); await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500); await S.shot(page, `md-${id.slice(8)}-phone`) }
return 'ok'
