// node sheet.mjs out cols width file...
import { chromium } from 'playwright'; import { readFileSync } from 'node:fs';
const [,, out, cols, width, ...files] = process.argv; const b = await chromium.launch({ args: ['--disable-gpu'] });
const p = await b.newPage({ viewport: { width: cols * width, height: 100 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${width}px)">` + files.map((f) => `<img style="width:${width}px;display:block" src="data:image/png;base64,${readFileSync('shots/' + f + '.png').toString('base64')}">`).join('') + '</body>');
await p.waitForTimeout(400); await p.screenshot({ path: `shots/${out}.png`, fullPage: true }); await b.close();
