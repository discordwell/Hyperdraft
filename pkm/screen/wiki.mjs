import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8282', game=process.argv[2]||'pokemon'
for (const size of ['desk','phone']) {
  const { page, shot, problems, close } = await open({ size, dir:'/tmp/pkm/screen/shots' })
  await page.goto(`${base}/draft/${game}/wiki`); await page.waitForSelector('.wiki-rule'); await new Promise(r=>setTimeout(r,2500)); await shot(`w-${game}-top-`+size)
  for (const id of ['manual-evolving','wiki-glossary','wiki-cards','wiki-decks']) {
    const there = await page.$('#'+id); if (!there) continue
    await page.evaluate((i)=>document.getElementById(i).scrollIntoView(),id); await new Promise(r=>setTimeout(r,2500)); await shot(`w-${game}-${id}-`+size) }
  console.log(size, 'wider than the page:', await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth), await problems()); await close() }
