// all.mjs <port> name=.. only=a,b  : every strike as a row of pictures over a real board, without the match running
import { open } from '~/tools/browse.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , port, ...rest] = process.argv
const o = { name: 'all', rec: 'gard', from: 50, only: '', size: 'desk', dim: .46, ts: '.35,.6,.8,.94,1.02,1.12,1.3', ...Object.fromEntries(rest.map((r) => r.split(/=(.*)/s).slice(0, 2))) }
const { page, problems, close } = await open({ size: o.size, delay: 0 }), base = `http://127.0.0.1:${port}`
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]') } catch {} })
await fetch(`${base}/api/hold`)
await page.goto(`${base}/play/rec~${o.rec}~${o.from}~${+o.from + 1}`); await page.waitForSelector('.pk-mon'); await new Promise((r) => setTimeout(r, 4000))
const shot = (await page.screenshot({ type: 'jpeg', quality: 90 })).toString('base64')
const out = await page.evaluate(async ({ shot, o }) => {
  const s = await import('/src/table/games/pokemon/strikes.ts')
  const img = new Image(); img.src = `data:image/jpeg;base64,${shot}`; await img.decode()
  const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height } }
  const a = r('.pk-active[data-side=foe]'), b = r('.pk-active[data-side=you]'), W = innerWidth, H = innerHeight
  const names = o.only ? o.only.split(',') : Object.keys(s.STRIKES).filter((n) => !s.STRIKES[n].runs)
  const ts = o.ts.split(',').map(Number), box = { x: Math.max(0, b.x - b.w * .75), y: 0, w: Math.min(W, a.x + a.w * .75) - Math.max(0, b.x - b.w * .75), h: Math.min(H, b.y + b.h * .8) }, tw = o.size === 'phone' ? 200 : 300, th = Math.round(tw * box.h / box.w)
  const sheets = []
  for (let g = 0; g < names.length; g += 7) {
    const some = names.slice(g, g + 7), sheet = document.createElement('canvas'); sheet.width = tw * ts.length; sheet.height = (th + 14) * some.length; const sc = sheet.getContext('2d'); sc.fillStyle = '#fff'; sc.fillRect(0, 0, sheet.width, sheet.height)
    some.forEach((name, row) => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), after = document.createElement('canvas'); after.width = W / 4; after.height = H / 4; const late = after.getContext('2d')
      const colour = '#ffe9c0'
      let next = 0, runs = (s.STRIKES[name].lasts * 600), dt = 16 / runs, stays = Math.exp(-16 / 75)
      sc.fillStyle = '#a00'; sc.font = '12px sans-serif'; sc.fillText(name, 2, row * (th + 14) + 11)
      for (let t = 0; t < 1.7 && next < ts.length; t += dt) {
        c.clearRect(0, 0, W, H); s.draw(s.STRIKES[name], c, a, [b], 180, t, colour)
        late.globalCompositeOperation = 'destination-in'; late.fillStyle = `rgb(0 0 0 / ${stays})`; late.fillRect(0, 0, W / 4, H / 4); late.globalCompositeOperation = 'lighter'; late.globalAlpha = 1 - stays; late.drawImage(cv, 0, 0, W / 4, H / 4); late.globalAlpha = 1
        c.globalCompositeOperation = 'destination-over'; c.drawImage(after, 0, 0, W, H); c.globalCompositeOperation = 'source-over'
        if (t >= ts[next]) {
          const f = document.createElement('canvas'); f.width = W; f.height = H; const fc = f.getContext('2d'); fc.drawImage(img, 0, 0, W, H); fc.fillStyle = `rgb(11 20 48 / ${o.dim})`; fc.fillRect(0, 0, W, H)
          for (const q of [a, b]) fc.drawImage(img, (q.x - q.w / 2) * img.width / W, (q.y - q.h / 2) * img.height / H, q.w * img.width / W, q.h * img.height / H, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h)
          fc.drawImage(cv, 0, 0); sc.drawImage(f, box.x, box.y, box.w, box.h, next * tw, row * (th + 14) + 14, tw - 2, th); next++
        }
      }
    })
    sheets.push(sheet.toDataURL('image/jpeg', .85).split(',')[1])
  }
  return sheets
}, { shot, o })
mkdirSync('/tmp/pk4/out', { recursive: true }); out.forEach((b, i) => writeFileSync(`/tmp/pk4/out/${o.name}-${i}.jpg`, Buffer.from(b, 'base64')))
const bad = await problems(); if (bad.length) console.log(bad.join('\n')); console.log('sheets', out.length); await close()
