import { createRequire } from 'module'; import { readFileSync } from 'fs';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.setContent('<p>'); await p.addScriptTag({ content: readFileSync(new URL('./out.js', import.meta.url), 'utf8') });
for (const row of await p.evaluate(() => window.measure())) console.log(row.map((c, i) => (i ? c : String(c).padEnd(16))).join(' | ')); await b.close();
