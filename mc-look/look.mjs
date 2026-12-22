// node look.mjs <page?query> <out name> [desk|phone]
import { open } from '~/tools/browse.mjs'
import { pathToFileURL } from 'node:url'
const [,, url, name, size = 'desk'] = process.argv
const { page, problems, close } = await open({ size, delay: 0, dir: '/tmp/mc-look' })
page.on('console', (m) => console.log(m.text().slice(0, 400)))
const [f, q = ''] = url.split('?')
const t = Date.now(); await page.goto(pathToFileURL(f).href + (q ? '?' + q : ''), { timeout: 60000 }); console.log('loaded', Date.now() - t); await page.waitForTimeout(700)
await page.screenshot({ path: `/tmp/mc-look/${name}.png`, timeout: 60000 }); console.log((await problems()).join('\n')); await close()
