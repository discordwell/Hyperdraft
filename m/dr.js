await page.goto('http://127.0.0.1:8262/draft/mtg');await page.waitForSelector('.t-start');await wait(1200);await shot('door1-'+size);
const t0=Date.now();while(Date.now()-t0<15000&&await page.evaluate(()=>document.querySelector('.ty-door canvas')?.style.opacity)!=='1')await wait(200);const t1=Date.now()-t0;await wait(600);await shot('door-'+size);
await page.locator('.t-start').click();await page.waitForSelector('.ty');const t2=Date.now();const out=[];for(let i=0;i<20;i++){out.push([Date.now()-t2,await page.evaluate(()=>[document.querySelector('.ty canvas.ty-ground')?.style.opacity,document.querySelectorAll('.ty-sheet').length,innerHeight-document.querySelector('.ty').clientHeight])]);if(i===1)await shot('open-'+size);if(out.at(-1)[1][0]==='1')break;await wait(250)}
return [t1,out]
