import { open } from '~/tools/browse.mjs';
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 });
await page.goto('http://127.0.0.1:8141/draft/draft'); await page.waitForTimeout(3000); await shot('door');
console.log(page.url(), (await page.evaluate(()=>document.body.innerText)).slice(0,3000));
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].map(b=>b.className+' | '+b.textContent.trim().slice(0,60)).join('\n')));
console.log(await problems()); await close();
