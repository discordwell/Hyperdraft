import { open } from '/tmp/record/hearing.mjs'
const [, , port] = process.argv, base = `http://127.0.0.1:${port}`
const { page, problems, close, heard } = await open({ size: 'desk', delay: 20 })
await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["cats"]'); const A = window.AudioContext; window.AudioContext = class extends A { constructor() { super(); window.__heard(['CONTEXT', '', Math.round(performance.now()), '']) } } })
const id = (await (await page.request.post(`${base}/api/table`, { data: { game: 'cats', level: 'regular', seed: 11 } })).json()).id
const steps = async (i) => (await (await page.request.get(`${base}/api/table/${i}?since=0`)).json()).steps.map((s) => `${s.by}:${s.kind}`)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(4000)
console.log('no press yet; steps', await steps(id), 'heard', JSON.stringify(heard))
await page.mouse.click(860, 20); await page.waitForTimeout(600); console.log('pressed; heard', JSON.stringify(heard)); heard.length = 0
await page.goto('about:blank'); await page.goto(`${base}/draft/cats`); await page.waitForSelector('.t-start'); await page.waitForTimeout(500); console.log('door', JSON.stringify(heard))
for (let i = 0; i < 4; i++) { await page.click('.t-start'); await page.waitForSelector('.t-play'); await page.waitForTimeout(4500); console.log('from the door by a press; steps', await steps(page.url().split('/').pop()), 'heard', JSON.stringify(heard)); heard.length = 0; await page.goto(`${base}/draft/cats`); await page.waitForSelector('.t-start') }
console.log((await problems()).join('; ')); await close()
