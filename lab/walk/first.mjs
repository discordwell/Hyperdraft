import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--disable-gpu'] })
for (const n of [1, 2]) { const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(), t = Date.now()
  await p.goto('https://hyperdraft.discordwell.com/', { waitUntil: 'commit' }); await p.waitForFunction(() => [...document.querySelectorAll('.shelf-lead img, .shelf-beside img')].filter((i) => i.complete && i.naturalWidth).length === 3)
  console.log('the first three pictures stand after', Date.now() - t, 'ms'); if (n === 2) console.log(await p.evaluate(() => [document.querySelector('meta[property="og:image"]').content, document.querySelector('link[rel=icon]').href, document.querySelectorAll('.shelf-new').length, [...document.querySelectorAll('.shelf-lead img, .shelf-beside img')].map((i) => i.currentSrc.replace(/.*\//, ''))])); await c.close() }
await b.close()
