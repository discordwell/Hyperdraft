const go = async (id, name) => { await page.goto(`http://localhost:8272/cards/draft/run/${id}`); await wait(2500); await shot(name); };
