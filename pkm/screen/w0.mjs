import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size:'desk', dir:'/tmp/pkm/screen/shots' })
page.on('console',m=>console.log(m.text().slice(0,400))); page.on('pageerror',e=>console.log('ERR',String(e).slice(0,600)))
await page.goto('http://127.0.0.1:8282/draft/pokemon/wiki'); await new Promise(r=>setTimeout(r,6000)); await shot('w0'); console.log(await problems()); await close()
