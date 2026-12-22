await S.page.mouse.click(1010, 668); await sleep(1500); await S.shot('s1');
const i = (await S.info()).slice(0, 900);
return i + '\n' + await S.short();
