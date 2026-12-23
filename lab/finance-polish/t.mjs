import { open } from '~/tools/browse.mjs'
import { listenIn, film } from './film2.mjs'
const { page, close } = await open({ size: 'desk', delay: 0 }); await listenIn(page)
await page.goto('http://127.0.0.1:8967/draft'); await new Promise((r) => setTimeout(r, 3000))
const probe = () => page.evaluate(() => new Promise((ok) => { const out = []; let n = 0; const go = (t) => { out.push([Math.round(t), Math.round(performance.now()), Math.round(document.timeline.currentTime)]); if (++n < 6) requestAnimationFrame(go); else ok(out) }; requestAnimationFrame(go) }))
console.log(JSON.stringify(await probe())); const f = await film(page, './shots/t'); await new Promise((r) => setTimeout(r, 2000)); console.log(JSON.stringify(await probe())); await f.end(); await close()
