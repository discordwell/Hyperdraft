import { open } from '~/tools/browse.mjs'
import { pathToFileURL } from 'node:url'
const [file,size,out,...qs]=process.argv.slice(2)
const { page, problems, close } = await open({ size, delay: 0, dir: '/tmp/ck/s' })
for(const q of qs){ await page.goto(pathToFileURL(file).href+'?'+q); await page.waitForTimeout(900); await page.screenshot({path:`/tmp/ck/s/${out}-${size}-${q.replace(/\W+/g,'_')}.png`}); const w=await problems(); if(w.length)console.log(q,w.slice(0,6)) }
await close()
