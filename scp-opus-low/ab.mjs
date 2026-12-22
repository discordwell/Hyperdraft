import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const { page, close } = await open({ size: 'phone', delay: 0, dir: '/tmp/scp-opus-low/ab' })
const url = 'file://$LEAD/looks/scp/opus/index.html?m=4'
const V = {
  asis: '', noFbg: 'doorway.style.background="none"', noCanvas: 'doorway.querySelector("canvas").remove()', noOverflow: 'doorway.style.overflow="visible"',
  clip: 'doorway.style.overflow="visible";doorway.style.clipPath="inset(0)"', noTrans: 'doorway.querySelectorAll(".leaf").forEach(e=>e.style.transition="none")', noFilter: 'doorway.querySelectorAll(".leaf div").forEach(e=>e.style.filter="none")', noUi: 'hall.querySelector(".ui").remove()',
}
for (const [k, js] of Object.entries(V)) {
  await page.goto(url); await page.waitForTimeout(900)
  await page.evaluate((js) => { eval(js); doorway.querySelectorAll('.leaf').forEach((e) => { if (e.style.transition !== 'none') e.style.transition = 'transform 6s linear' }) }, js)
  await page.waitForTimeout(200); await page.evaluate(() => doorway.classList.add('open')); const got = []
  for (let i = 0; i < 2; i++) { await page.waitForTimeout(300); const b = (await page.screenshot()).toString('base64')
    got.push(await page.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, y0 = 1e9, y1 = 0; for (let j = 3; j < d.length; j += 4) if (!d[j]) { n++; const y = Math.floor(j / 4 / c.width); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return n ? [n, y0, y1] : 0 }, b)) }
  console.log(k, JSON.stringify(got))
}
await close()
