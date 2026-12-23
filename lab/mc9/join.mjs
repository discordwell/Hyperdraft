// node join.mjs <out.png> <pic> ...: pictures side by side, each at most 1400 high (its lower end)
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const [, , out, ...pics] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1900, height: 1000 } })
await p.setContent(`<body style="margin:0;display:flex;gap:10px;background:#888;align-items:flex-end;height:1000px;overflow:hidden">${pics.map((f) => `<img style="width:${Math.floor(1880 / pics.length)}px" src="data:image/png;base64,${readFileSync(f).toString('base64')}">`).join('')}`)
await p.screenshot({ path: out }); await b.close()
