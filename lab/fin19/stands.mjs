import { open } from '~/lab/fin19/browse.mjs'
const [, , port] = process.argv
for (const size of ['desk', 'phone', 'desk', 'phone']) { const { page, close } = await open({ size, delay: 0 }); page.setDefaultTimeout(60000); await page.goto(`http://127.0.0.1:${port}/draft/finance`, { waitUntil: 'commit' }); await page.waitForSelector('.fi-door[data-there]')
  console.log(size, JSON.stringify(await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByName('first-contentful-paint')[0]; return { html: Math.round(n.responseEnd), words: Math.round(p?.startTime ?? -1), street: Math.round(performance.now()), wire: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + r.transferSize, 0) / 1000) } }))); await close() }
