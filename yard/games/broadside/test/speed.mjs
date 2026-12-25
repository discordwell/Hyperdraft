// How long the page takes from the press on its link to the first press that does something (site.check.mjs --speed [--slow N] [--net MBIT] [--reads S]),
// in a browser that has never been there: the processor slowed (four times where nothing else is said), the line as fast as the machine or
// so many Mbit a second with 60 ms to the first byte, the title read for so many seconds before Hard is pressed. The files come as the host sends them, pressed; so many KB are what went over the line. It says when the title is there, when the
// ships of the game have taken the place of the picture, how long the press on Hard waits for an answer that is seen, when the first card can be lifted, what was fetched by then, and which stretches of work held the page up.
export async function speed({ page, address, phone, shot }, { slow = 4, net = null, reads = 0 }) {
  const cdp = await page.context().newCDPSession(page), got = []
  await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: false }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow })
  if (net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: net * 125000, uploadThroughput: net * 125000 })
  const names = new Map(), t0 = Date.now(), now = () => Date.now() - t0
  cdp.on('Network.requestWillBeSent', (e) => names.set(e.requestId, [e.request.url.replace(address, '').replace(/^data:.*/, 'data:'), now()])); cdp.on('Network.loadingFinished', (e) => { const [name, from] = names.get(e.requestId) ?? ['?', 0]; if (name !== 'data:') got.push({ name: name || 'index.html', from, to: now(), kb: Math.round(e.encodedDataLength / 1024) }) })
  await page.addInitScript(() => { const all = window.top.__long ??= []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) all.push([Math.round(performance.timeOrigin + e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }) } catch {} })
  const said = [], mark = (what) => { const t = now(); said.push([what, t]); console.log(`${(t / 1000).toFixed(1).padStart(6)} s  ${what}`); return t }
  void page.goto(address); await page.waitForSelector('[data-control=new-hard]', { state: 'visible' }); mark('the title is there, with its picture')
  const stood = page.waitForSelector('.sa-gone', { state: 'attached', timeout: 60000 }).then(() => mark('the ships of the game stand in the place of the picture'))
  const hers = page.waitForFunction(() => !document.querySelector('[data-early-title]') && document.querySelector('[data-region=title]'), null, { polling: 20 }).then(() => mark('the script has the title')); if (reads) { await hers; await page.waitForTimeout(reads * 1000) }
  const button = page.locator('[data-control=new-hard]'), sees = page.evaluate(() => new Promise((go) => addEventListener('pointerdown', (e) => { const t = performance.timeOrigin + e.timeStamp, look = () => (document.querySelector('[data-region=title]') && !document.querySelector('[data-kept-press]') ? requestAnimationFrame(look) : go(Math.round(performance.timeOrigin + performance.now() - t))); look() }, true)))
  await (phone ? button.tap() : button.click()); mark('Hard is pressed'); mark(`the press was seen to be taken, after ${await sees.catch(() => '?')} ms`); await stood
  const T = (f, a) => page.frames().find((f) => f !== page.mainFrame())?.evaluate(f, a).catch(() => null), until = async (f) => { for (let i = 0; i < 3000; i++) { const r = await T(f); if (r) return r; await page.waitForTimeout(20) } throw new Error('it never came') }
  await until(() => window.table.scene.flying); mark('the eye is on its way round her'); await until(() => !window.table.scene.flying); mark('it has come')
  // a run begins under the crane: the first press that does something takes a card there
  const at = await until(() => { const c = document.querySelector('.road:not(.coming,.sailing) [data-road="card:0"]:not(:disabled)'); if (!c) return null; const b = c.getBoundingClientRect(), was = window.lay; window.lay = `${b.x} ${b.y}`; window.stood ??= JSON.stringify(window.table.road.state); return b.width && was === window.lay ? [b.x + b.width / 2, b.y + b.height / 2] : null })
  if (phone) await page.touchscreen.tap(...at); else await page.mouse.click(...at); await until(() => JSON.stringify(window.table.road.state) !== window.stood); const first = mark('the first press has done something: a card is taken'); await shot('first press')
  console.log(`fetched by then: ${got.reduce((n, q) => n + q.kb, 0)} KB\n${got.sort((a, b) => a.from - b.from).map((q) => `  ${String(q.kb).padStart(5)} KB  ${(q.from / 1000).toFixed(1)} to ${(q.to / 1000).toFixed(1)} s  ${q.name}`).join('\n')}`)
  const long = await page.evaluate(() => window.__long ?? []); console.log(`held up for more than 0.2 s: ${long.filter((q) => q[1] > 200).map(([t, d]) => `${((t - t0) / 1000).toFixed(1)} s for ${(d / 1000).toFixed(1)}`).join('; ') || 'never'}`); return first
}
