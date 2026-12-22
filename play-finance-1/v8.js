await S.page.getByRole('button', { name: 'Look back' }).click(); await sleep(1500); await S.shot('a1'); const b1 = await S.dom('button');
await S.page.keyboard.press('Escape'); await sleep(800); await S.shot('a2'); const b2 = await S.dom('button');
return b1 + '\n----\n' + b2 + '\n' + (await S.page.innerText('body')).slice(-600);
