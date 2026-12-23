import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2]}`, { page, close } = await open({ size: 'desk', delay: 0 })
await fetch(`${base}/api/hold`); await page.goto(`${base}/play/rec~gard~50~51`); await page.waitForSelector('.pk-mon'); await new Promise((r) => setTimeout(r, 3000))
console.log(await page.evaluate(async () => {
  const out = []
  for (const file of ['strikes.ts', 'old-strikes.ts']) {
    const s = await import(`/src/table/games/pokemon/${file}`)
    for (const name of ['Burning Darkness', 'Miracle Force', 'Photon Blaster', 'Thunderbolt', 'Scorching Earth']) {
      const cv = document.createElement('canvas'); cv.width = 1300; cv.height = 900; const c = cv.getContext('2d'), a = { x: 900, y: 400, w: 250, h: 350 }, b = { x: 400, y: 400, w: 250, h: 350 }
      const all = []
      for (let t = 0.3; t < 1.4; t += 0.02) { const t0 = performance.now(); c.clearRect(0, 0, 1300, 900); s.draw(s.STRIKES[name], c, a, [b], 200, t, file[0] === 's' ? '#ff8800' : undefined); all.push(performance.now() - t0); await new Promise((r) => requestAnimationFrame(r)) }
      all.sort((x, y) => x - y); out.push(`${file} ${name}: script ms/frame median ${all[all.length >> 1].toFixed(2)}, p95 ${all[Math.floor(all.length * .95)].toFixed(2)}`)
    }
  }
  return out.join('\n')
}))
await close()
