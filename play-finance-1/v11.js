const p = S.page;
await p.locator('.t-main').click(); await sleep(900);
await p.getByRole('button', { name: 'Other decks' }).click(); await sleep(2500);
await p.locator('[aria-label="The Deep End"]').first().click(); await sleep(300);
await p.locator('[aria-label="Bull Run"]').last().click(); await sleep(700); await S.shot('a5');
const t = (await p.innerText('body')).replace(/\n+/g, ' | ');
await p.locator('.t-start').click(); await sleep(4000); await S.shot('a6');
return t + '\n' + p.url() + '\n' + (await S.info()) + await S.dom('[data-move]');
