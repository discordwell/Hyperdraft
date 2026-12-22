import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, file, out, w=1980, h=1040, wait=300] = process.argv;
const b = await chromium.launch({ args: ['--disable-gpu'] }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERR', String(e)));
await p.goto(file.startsWith('file') ? file : 'file://' + file); await p.waitForTimeout(+wait); await p.screenshot({ path: out }); console.log('title', await p.title()); await b.close();
