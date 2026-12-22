import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size:'phone' })
await page.goto('http://127.0.0.1:8141/play/cd3e486d8c014b90'); await page.waitForTimeout(4000); await shot('won'); console.log((await page.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ').slice(-400)); await close()
