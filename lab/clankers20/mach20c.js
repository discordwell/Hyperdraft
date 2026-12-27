const out = []
for (const size of ['desk', 'phone']) {
  for (const seed of [20001, 20003]) { const page = await S.scene(size, seed, 'bulwark', 'mirth', { ms: 2500, shot: false }); await S.shot(page, `mc-${seed}-${size}`, size === 'desk' ? [0, 90, 1728, 420] : [0, 60, 390, 330]) }
  for (const id of ['c2000000b4560045', 'c2000000b4560063', 'c2000000f35a0067', 'c2000000f35a0094']) { const page = await S.page(size); await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500); await S.shot(page, `mc-${id.slice(8)}-${size}`)
    if (id.endsWith('b4560045')) { const m = page.locator('.clk-machine .clk-does').first(), r = await m.boundingBox(); if (size === 'desk') { await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 6 }); await wait(700); await S.shot(page, `mc-read-${size}`); await page.mouse.move(5, 5) } else { await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await wait(700); await S.shot(page, `mc-read-${size}`); await page.touchscreen.tap(200, 420) } }
    out.push(`${id} ${size} ${await page.evaluate(() => `${document.querySelectorAll('.t-banner').length} banners`)}`) }
}
return out.join('\n')
