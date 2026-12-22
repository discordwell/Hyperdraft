await S.page.mouse.click(1496, 865); await sleep(2000); await S.shot('c1');
const um = await S.read(['Umbrella']);
const it = (await S.info()).slice(0, 500);
const u = (await S.at('their Unicorn'))[1]; const c = await S.hand('Foreclose');
await S.drag(c.x, c.y, u.x, u.y, 'c2'); await sleep(900); await S.shot('c3'); await sleep(5000); await S.shot('c4');
return um.slice(-300) + it + (await S.page.innerText('body')).slice(-260).replace(/\n+/g, ' | ') + await S.dom('button');
