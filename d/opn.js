const id = await page.evaluate(async (s) => (await (await fetch('/api/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed: s }) })).json()).id, 5)
await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(3000)
return await page.evaluate(async () => {
  const long = [], t0 = performance.now(); new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push([Math.round(e.startTime - t0), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] })
  document.querySelector('.dr-go').click()
  const gaps = []; let was = t0, first = 0
  await new Promise((ok) => { const f = () => { const n = performance.now(); if (n - was > 60) gaps.push([Math.round(was - t0), Math.round(n - was)]); was = n; if (!first && document.querySelector('[data-card]')) first = Math.round(n - t0); n - t0 < 4000 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) })
  return { first, gaps, long }
})
