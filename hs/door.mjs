import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 30 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 20000 }); await wait(4000); await shot(`door-${size}`)
await page.click('.t-start'); await page.waitForSelector('.t-intro', { timeout: 15000 }); await wait(1500); await shot(`intro1a-${size}`); await wait(1700); await shot(`intro1b-${size}`)
await page.click('.t-intro .t-main'); await wait(2500); await shot(`intro2a-${size}`); await wait(1500); await shot(`intro2b-${size}`)
console.log(await problems()); await close()
