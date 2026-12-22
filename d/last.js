const go = async (id, name) => { await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(4500); await shot(name + '-' + size) }
await go('aaaaaaaaaaaaaa01', 'sp'); await go('aaaaaaaaaaaaaa02', 'bd'); await go('aaaaaaaaaaaaaa03', 'ov')
