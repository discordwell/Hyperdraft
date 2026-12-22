await S.page.mouse.move(1496, 865, { steps: 3 }); await sleep(900); await S.shot('y1');
await S.page.mouse.click(1496, 865); await sleep(500); await S.shot('y2');
const t = (await S.page.innerText('body')).slice(-200).replace(/\n/g, ' | ');
return t + '\n' + await S.short();
