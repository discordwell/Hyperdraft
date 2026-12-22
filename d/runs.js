const vis = async (id, n) => { await page.goto('http://localhost:8272/draft/draft/run/' + id).catch(() => {}); await wait(3500); await shot(n + '-' + size); return location => 1 }
