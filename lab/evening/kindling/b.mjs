import { open } from '~/tools/browse.mjs';
const { page, shot, problems, close } = await open({ size: 'desk' });
await page.goto('http://127.0.0.1:8141/draft/kindling'); await page.waitForTimeout(3000);
await page.getByText('Regular',{exact:true}).click(); await page.locator('.t-start').click();
await page.waitForTimeout(5000); console.log(page.url());
await shot('m1-start'); console.log(await page.evaluate(()=>document.body.innerText));
console.log(await page.evaluate(()=>document.querySelector('.t-table')?.outerHTML.replace(/style="[^"]*"/g,'').slice(0,14000)));
console.log(await problems()); await close();
