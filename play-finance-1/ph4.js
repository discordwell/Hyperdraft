const old = S.hold;
S.hold = async (x, y, n) => { const t = await old(x, y, n); const c = S.page.locator('.t-close, [aria-label="Close"]'); if (await c.count()) { await c.first().tap(); await sleep(400); } return t; };
return 'ok';
