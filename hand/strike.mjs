import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
mkdirSync('/tmp/hand/slow/strike', { recursive: true })
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 420 } })
await p.goto('http://127.0.0.1:5976/'); await new Promise((r) => setTimeout(r, 2500))
await p.evaluate(async () => {
  const { strike } = await import('/src/table/kit/motion.tsx')
  document.body.innerHTML = '<div id=z style="position:fixed;inset:0;background:#3a5a48"></div>'
  const put = (x, y, c) => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '80px', height: '110px', background: c, borderRadius: '8px', border: '3px solid #fff' }); z.append(e); return e }
  window.told = []
  document.addEventListener('t-blow', (e) => told.push(e.detail))
  ;[[60, 250, 90, 30, .15], [330, 250, 420, 30, .5], [620, 250, 800, 60, 1]].forEach(([x, y, u, v, heavy], i) => strike(put(x, y, '#d9a441'), put(u, v, '#7d2f2f'), { by: 'a' + i, at: 'b' + i, heavy }))
  window.all = document.getAnimations(); all.forEach((a) => a.pause())
})
for (let i = 0; i < 18; i++) { await p.evaluate((t) => all.forEach((a) => { a.currentTime = t }), i * 33); await p.screenshot({ path: `/tmp/hand/slow/strike/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }) }
console.log(JSON.stringify(await p.evaluate(() => told))); await b.close()
