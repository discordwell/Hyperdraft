const p = S.page; const out = [];
await S.shot('o0'); out.push(await S.dom('.t-close'));
await p.locator('[aria-label="What happened"]').tap(); await sleep(900); await S.shot('o1'); out.push(await S.dom('.t-close'));
const n = await p.locator('.t-close').count(); if (n) await p.locator('.t-close').last().tap(); await sleep(600); await S.shot('o2'); out.push(await S.dom('.t-close'));
return out.join('\n--\n');
