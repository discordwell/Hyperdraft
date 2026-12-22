const p = S.page;
await p.locator('[aria-label="What happened"]').click(); await sleep(700);
await p.getByRole('button', { name: /Quick Money plays Fox/ }).first().click(); await sleep(1500); await S.shot('a3');
await p.keyboard.press('Escape'); await sleep(900); await S.shot('a4');
await p.locator('.t-main').click(); await sleep(900);
await p.getByRole('button', { name: 'Other decks' }).click(); await sleep(2500);
await p.locator('[aria-label="The Deep End"]').first().click(); await sleep(300);
await p.locator('[aria-label="Bull Run"]').last().click(); await sleep(700); await S.shot('a5');
return (await p.innerText('body')).replace(/\n+/g, ' | ');
