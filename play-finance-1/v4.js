await S.page.locator('.t-continue').click(); await sleep(3000);
S.lines = async () => (await S.go('w')).split('\n').map(l => l.replace(/Bear Raid v Quick Money, Hard /, '').replace(/Rate today/, 'R').slice(0, 300)).join('\n');
return await S.lines();
