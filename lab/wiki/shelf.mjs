import { open } from '~/tools/browse.mjs'
const [, , base, out] = process.argv
await Promise.all(['desk', 'phone'].map(async (size) => { const { page, close } = await open({ size }); await page.goto(`${base}/draft`); await page.waitForLoadState('networkidle', { timeout: 9000 }).catch(() => {}); await page.waitForTimeout(600); await page.screenshot({ path: `${out}/all-${size}.png` }); console.log(size, await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight])); await close() }))
