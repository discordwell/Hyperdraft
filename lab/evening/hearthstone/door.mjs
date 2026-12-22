import { open } from '~/tools/browse.mjs'
const size=process.argv[2]||'desk';
const { page, shot, problems, close } = await open({ size })
await page.goto('http://127.0.0.1:8141/draft/hearthstone'); await page.waitForTimeout(5000); await shot('door-'+size)
console.log(await page.evaluate(()=>document.body.innerText.slice(0,3000)));
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],input,select')].map(b=>{const r=b.getBoundingClientRect();return [b.tagName,b.className,(b.getAttribute('aria-label')||b.textContent).trim().slice(0,60),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)].join('|')}).join('\n')));
console.log(await problems()); await close();
