await S.tap(112, 484); await sleep(900); await S.page.getByRole('button',{name:'Take Trust Fund'}).tap(); await sleep(2500); await S.shot('p1'); return (await S.info()).slice(0, 700);
