import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8282'
for (const size of ['desk','phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 40, dir:'/tmp/pkm/screen/shots' })
  await page.goto(base+'/draft/pokemon'); await page.waitForSelector('.t-start'); await new Promise(r=>setTimeout(r,1800)); await shot('door-'+size)
  await page.locator('.t-start').click(); await page.waitForSelector('.t-intro, .t-sheet',{timeout:20000}); await new Promise(r=>setTimeout(r,1500)); await shot('intro1-'+size)
  await page.locator('.t-sheet button, .t-intro button').last().click(); await new Promise(r=>setTimeout(r,700)); await shot('intro2-'+size)
  await page.locator('.t-sheet button, .t-intro button').last().click(); await new Promise(r=>setTimeout(r,2500)); await shot('start-'+size)
  console.log(await problems()); await close() }
