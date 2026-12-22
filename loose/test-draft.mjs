import {open} from '~/tools/browse.mjs';
const {page,problems,close}=await open({size:'desk',delay:0});
await page.goto('file://$LEAD/looks/draft/astra/index.html?m=1');
const a=await page.locator('.card[data-id="llanowar"]').boundingBox();
const z=await page.locator('#pickZone').boundingBox();
await page.mouse.move(a.x+a.width/2,a.y+a.height/2); await page.mouse.down(); await page.mouse.move(z.x+z.width/2,z.y+z.height/2,{steps:10}); await page.mouse.up();
await page.waitForTimeout(100);
console.log('picked',await page.locator('.mini-card').count(),'mode2',await page.locator('#app').evaluate(e=>e.className));
console.log(await problems()); await close();
