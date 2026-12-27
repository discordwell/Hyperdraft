import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await (await b.newContext({ viewport: { width: 1500, height: 900 } })).newPage()
p.on('pageerror', (e) => console.log(String(e)))
await p.goto('http://127.0.0.1:8798/draft/cats'); await p.waitForSelector('.t-start')
await p.evaluate(async (list) => {
  const { paintCat, paintFace, frameOf, HEADBOX } = await import('/src/table/games/cats/paint/cat.ts')
  document.body.innerHTML = ''; document.body.style.cssText = 'background:#8b6f8f;margin:0'
  const c = document.createElement('canvas'); c.width = 1500; c.height = 900; document.body.append(c); const g = c.getContext('2d')
  const [cats, poses] = list
  cats.forEach((k, i) => poses.forEach((name, j) => {
    const [pose, face] = name.split(':'), f = frameOf(k, pose), s = paintCat(k, pose, 1.5), x = 120 + j * 185, y = 190 + i * 215
    const put = (sheet, bx, dx = 0, dy = 0, r = 0) => { g.save(); g.translate(x + dx * 1.5, y + dy * 1.5); g.rotate(r); g.drawImage(sheet, bx[0] * 1.5, bx[1] * 1.5, bx[2] * 1.5, bx[3] * 1.5); g.restore() }
    if (!f.tail.front) put(s.tail, f.box); put(s.body, f.box); if (f.tail.front) put(s.tail, f.box)
    put(face ? paintFace(k, pose, 1.5, face) : s.open, HEADBOX, f.head[0], f.head[1], f.head[2])
  }))
}, [process.argv[2].split(','), process.argv[3].split(',')])
await p.screenshot({ path: '~/lab/cats19/shots/poses.jpg', quality: 88 }); await b.close()
