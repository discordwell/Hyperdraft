import { open } from '/tmp/record/hearing.mjs'
const [, , port, game] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size: 'desk', delay: 20 })
await page.addInitScript((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); localStorage.setItem('hyperdraft:table:sound', 'false') }, game)
const id = (await (await page.request.post(`${base}/api/table`, { data: { game, level: 'regular', seed: 9 } })).json()).id
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const cdp = await page.context().newCDPSession(page)
for (const s of [3, 10, 20]) { await new Promise((r) => setTimeout(r, s * 1000)); const p = await (await page.request.get(`${base}/api/table/${id}?since=0`)).json()
  const t0 = Date.now(); const r = await cdp.send('Runtime.evaluate', { expression: 'document.querySelector(".t-play").outerHTML.slice(0,300) + " | " + document.querySelector(".t-strip").innerText', returnByValue: true }); console.log(s, 'server', p.turn, p.steps.map((x) => (x.by ?? '-')[0] + ':' + x.kind).join(' '), '| answered in', Date.now() - t0, 'ms |', r.result.value.replace(/\n/g, ' ')) }
const fps = await page.evaluate(() => new Promise((ok) => { let n = 0; const s = performance.now(), f = () => { n++; performance.now() - s > 4000 ? ok((n / 4).toFixed(1)) : requestAnimationFrame(f) }; f() })); console.log('fps', fps)
await shot(`mc-${game}`); console.log((await problems()).join('; ')); await close()
