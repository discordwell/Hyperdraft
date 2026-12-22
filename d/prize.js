const go = async (id, name) => { await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(2600); await shot(name + '-' + size) }
await go('aaaaaaaaaaaaaa01', 'sp'); await go('aaaaaaaaaaaaaa02', 'bd')
await page.locator('.dr-go').first().click(); await page.waitForSelector('.t-play', { timeout: 15000 }).catch(() => {}); await wait(3500); await shot('pz-' + size)
return page.url()
