import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, url, out, w='1728', h='1200', wait='300'] = process.argv;
const b = await chromium.launch({args:['--disable-gpu']}); const p = await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.log('ERR',String(e),e.stack?.slice(0,400))); p.on('console',m=>console.log(m.text()));
await p.goto(url); await p.waitForTimeout(+wait); await p.screenshot({path:out}); await b.close();
