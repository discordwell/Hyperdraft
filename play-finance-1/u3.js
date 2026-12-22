const r = await S.read(['Foreclose', 'their Hummingbird']);
await S.page.locator('[aria-label="How it plays"]').click(); await sleep(1500); await S.shot('r1');
const t = await S.page.innerText('body');
return r + '\n\n' + S.page.url() + '\n' + t.slice(-5000) + '\n' + await S.dom('a,button');
