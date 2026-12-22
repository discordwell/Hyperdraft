const c = (await S.at('Cash Cow')).filter(e=>!e.h)[0], f = (await S.at('their Phoenix'))[0];
await S.drag(c.x, c.y, f.x, f.y, 'o0'); await sleep(250); await S.shot('o1'); await sleep(1500); 
return (await S.info()).slice(0,200);
