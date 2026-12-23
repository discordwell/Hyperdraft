import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:8976/draft')
const code = process.argv[2]
console.log(await p.evaluate(async (code) => { const m = await import('/src/table/games/minecraft/scene/places.ts'); return await new Function('m', `return (async () => { ${code} })()`)(m) }, code)); await b.close()
