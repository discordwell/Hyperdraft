// Slow motion: the page's own clock (timers, performance.now, pictures, every animation) runs `rate` times slower, so that a machine with few pictures a second shows all of a movement.
export async function slow(page, rate = 6) {
  await page.addInitScript((rate) => {
    if (window.__slow) return; const real = performance.now.bind(performance), t0 = real(), st = window.setTimeout.bind(window), si = window.setInterval.bind(window), raf = window.requestAnimationFrame.bind(window), d0 = Date.now()
    window.__slow = { on: false, base: 0, at: 0, lost: 0 }; const S = window.__slow
    const now = () => S.on ? S.base + (real() - S.at) / rate : real() - S.lost
    S.lost = 0
    performance.now = now
    window.setTimeout = (f, ms = 0, ...a) => st(f, S.on ? ms * rate : ms, ...a)
    window.setInterval = (f, ms = 0, ...a) => si(f, S.on ? ms * rate : ms, ...a)
    window.requestAnimationFrame = (f) => raf(() => f(now()))
    S.start = () => { S.base = now(); S.at = real(); S.on = true }
    S.stop = () => { const n = now(); S.on = false; S.lost = real() - n }
  }, rate)
  const cdp = await page.context().newCDPSession(page); await cdp.send('Animation.enable')
  return {
    rate,
    start: async () => { await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / rate }); await page.evaluate(() => window.__slow.start()) },
    stop: async () => { await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 }); await page.evaluate(() => window.__slow.stop()) },
  }
}
