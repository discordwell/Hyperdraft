const bad=[];page.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,300))});page.on('pageerror',e=>bad.push(String(e).slice(0,400)));
const open=async id=>{await page.goto('http://127.0.0.1:8262/play/'+id);await page.waitForSelector('.t-play',{timeout:60000});await wait(5000)};
const mid=async s=>{const b=await page.locator(s).first().boundingBox();return b&&[b.x+b.width/2,b.y+b.height/2]};
const drag=async(a,b,name,go=false)=>{const p=typeof a==='string'?await mid(a):a,q=typeof b==='string'?await mid(b):b;await page.mouse.move(...p);await page.mouse.down();for(let i=1;i<=14;i++){await page.mouse.move(p[0]+(q[0]-p[0])*i/14,p[1]+(q[1]-p[1])*i/14);await wait(18)}await wait(1500);if(name)await shot(name+'-'+size);if(go){await page.mouse.up();await wait(go===true?1800:go)}else{await page.keyboard.press('Escape');await page.mouse.up();await wait(400)}};
await open('ffc36a442db24390');
await page.mouse.move(...(await mid('.t-hand-card:nth-of-type(1)')));await wait(900);await shot('hover-'+size);
await drag('.t-hand-card >> nth=0','.ty-front','cast');
await open('5dbbe6d393874cd9');await drag('.ty-fig[data-can=use] >> nth=0','.ty-front','send',true);await shot('sent-'+size);
await open('9cb8a1c1b81c43dd');await shot('respond-'+size);
const i=await page.locator('.t-hand-card[data-can=use]').count();
if(i){await drag('.t-hand-card[data-can=use] >> nth=0','.ty-fig[data-thing] >> nth=0','aim')}
return [i,bad.slice(0,5)]
