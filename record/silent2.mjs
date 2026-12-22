import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [, , port] = process.argv, base = `http://127.0.0.1:${port}`
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), context = await browser.newContext({ viewport: { width: 1728, height: 934 } }), page = await context.newPage()
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["cats"]') } catch {} ; window.__l = []; const A = window.AudioContext; window.AudioContext = class extends A { constructor() { super(); window.__l.push('context') } }
  const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__l.push(`sound ${this.buffer.duration.toFixed(2)}`); return s.apply(this, a) } })
const cdp = await context.newCDPSession(page), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const look = async () => (await cdp.send('Runtime.evaluate', { expression: 'JSON.stringify([navigator.userActivation.hasBeenActive, !!document.querySelector(".t-play"), window.__l])', userGesture: false })).result.value
const id = (await (await context.request.post(`${base}/api/table`, { data: { game: 'cats', level: 'regular', seed: 11 } })).json()).id
await page.goto(`${base}/play/${id}`); await wait(12000)
console.log('nobody has pressed anything: [active, match shown, heard]', await look())
await page.mouse.move(860, 400); await wait(300); console.log('the mouse moved', await look())
await page.mouse.click(860, 20); await wait(700); console.log('a press on the header', await look())
await browser.close()
