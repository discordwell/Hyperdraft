// wiki.mjs SIZE OUT 'text to press'...   opens Magic's wiki and presses its way to a page
import { open } from '../table/lead/browse.mjs'
const [, , size, out, ...press] = process.argv
const { page, close } = await open({ size, delay: 20, dir: out })
await page.goto(`http://127.0.0.1:${process.env.PORT}/draft/mtg/wiki`); await page.waitForTimeout(6000)
for (const [i, what] of press.entries()) { await page.getByText(what, { exact: true }).first().click({ timeout: 8000 }).catch((e) => console.log('Error', what, e.message.slice(0, 200))); await page.waitForTimeout(2500); await page.screenshot({ path: `${out}/${i}.png` }) }
await close()
