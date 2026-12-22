import { open } from '~/tools/browse.mjs'
const { page, problems, close } = await open({ size:'desk', delay:0, dir:'/tmp/gltest' })
await page.goto('file:///tmp/gltest/index.html'); await page.waitForTimeout(300)
console.log(await problems()); await close()
