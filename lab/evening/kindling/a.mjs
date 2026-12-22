import { open } from '~/tools/browse.mjs';
const { page, shot, problems, close } = await open({ size: 'desk' });
await page.goto('http://127.0.0.1:8141/draft/kindling'); await page.waitForTimeout(4000);
await shot('door'); console.log(page.url()); console.log(await page.evaluate(()=>document.body.innerText));
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].map(b=>b.tagName+'.'+b.className+' | '+(b.getAttribute('aria-label')||b.textContent).trim().slice(0,80)).join('\n')));
console.log(await problems()); await close();
