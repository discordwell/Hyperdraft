const p = S.page; const out = [];
await S.play('Crocodile', 700, 560); await sleep(500); await S.shot('c3'); await sleep(2500);
const d = (await S.at('their Dove'))[0]; await S.play('Foreclose', d.x, d.y, 'c4'); await sleep(500); await S.shot('c5'); await sleep(2500); out.push((await S.info()).slice(0, 200));
await p.keyboard.press('Escape');
await S.play('Foreclose', 700, 560); await sleep(500); await S.shot('c8'); await p.keyboard.press('Escape'); await sleep(400);
const mv = S.page.mouse; await mv.click(180, 830); await sleep(800); await S.shot('c9'); await p.keyboard.press('Escape');
await p.locator('[aria-label="Menu"]').click(); await sleep(500); await p.getByRole('button', { name: 'Give up' }).click(); await sleep(900); await S.shot('c6'); out.push((await p.innerText('body')).slice(-200));
return out.join('\n') + '\n' + await S.dom('button');
