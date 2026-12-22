// node sheet.mjs <mode> [keys]  -> ./shots/sheet-<mode>.png
import { build } from '~/Hyperdraft/frontend/node_modules/esbuild/lib/main.js'
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [, , mode = 'all', arg = ''] = process.argv
const paint = '~/wt/cats/frontend/src/table/games/cats/paint'
const code = `
import { paintCat, frameOf, HEADBOX } from '${paint}/cat';
import { COATS } from '${paint}/coats';
function draw(g, key, pose, x, y, u, mood='up') { const f = frameOf(key, pose, mood), p = paintCat(key, pose, u * f.size, mood), z = u * f.size, b = f.box;
  if (f.shadow) { g.fillStyle='rgba(44,35,80,.3)'; g.beginPath(); g.ellipse(x+f.shadow[0]*z, y+f.shadow[1]*z, f.shadow[2]*z, f.shadow[3]*z, 0, 0, 7); g.fill(); }
  const T = () => g.drawImage(p.tail, x+b[0]*z, y+b[1]*z, b[2]*z, b[3]*z);
  if (!f.tail.front) T(); g.drawImage(p.body, x+b[0]*z, y+b[1]*z, b[2]*z, b[3]*z); if (f.tail.front) T();
  g.save(); g.translate(x+f.head[0]*z, y+f.head[1]*z); g.rotate(f.head[2]); g.scale(z*f.head[3], z*f.head[3]); g.drawImage(p.open, ...HEADBOX); g.restore(); }
const mode = ${JSON.stringify(mode)}, arg = ${JSON.stringify(arg)};
const c = document.querySelector('canvas'), g = c.getContext('2d'); c.width = 1728; c.height = mode === 'all' ? 1500 : 1240; g.fillStyle = '#5d9488'; g.fillRect(0,0,1728,1500); g.font='14px serif'; g.textAlign='center';
const t0 = performance.now(); let n = 0;
if (mode === 'all') Object.keys(COATS).forEach((k, i) => { const x = 100 + (i % 10) * 170, y = 230 + Math.floor(i / 10) * 285; draw(g, k, 'sit', x, y, 1.75, i % 7 === 6 ? 'back' : 'up'); g.fillStyle='#fff'; g.fillText(k, x, y + 22); n++ });
else { let y = 190; for (const k of arg.split(',')) { let x = 95; for (const p of ['sit','loaf','curl','sprawl','belly','stretch','eat','eatfront','leap','dangle']) { draw(g, k, p, x, p === 'dangle' ? y - 130 : y, 1.15); x += 175; n++ } g.fillStyle='#fff'; g.fillText(k, 95, y+20); y += 240 } }
document.title = String(Math.round((performance.now() - t0) / n * 10) / 10);
`
const out = await build({ stdin: { contents: code, resolveDir: paint, loader: 'ts' }, bundle: true, write: false, format: 'iife' })
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 1728, height: mode === 'all' ? 1500 : 1240 } })
p.on('pageerror', (e) => console.log(String(e)))
await p.setContent(`<body style="margin:0"><canvas></canvas><script>${out.outputFiles[0].text}</script>`)
mkdirSync('shots', { recursive: true }); await p.screenshot({ path: `shots/sheet-${mode}.png` }); console.log('ms a cat', await p.title()); await b.close()
