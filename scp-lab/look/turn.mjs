// turn.mjs <port> <game> ...   from Play on the door to the table: when it is there, lit, and the old page gone
import { open } from '~/tools/browse.mjs'
const [, , port, ...games] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [g, size = 'desk'] of games.map((x) => x.split(':'))) {
  const { page, close } = await open({ size })
  await page.addInitScript(() => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp', 'kindling', 'cats', 'finance', 'mtg', 'hearthstone', 'depths', 'clankers']))
    window.__t = []
    const say = (w) => window.__t.push([Math.round(performance.now()), w])
    const own = document.startViewTransition?.bind(document)
    if (own) document.startViewTransition = (f) => { say('asked'); const t = own(async () => { say('put up'); await f(); say('stands (frozen)') }); t.ready.then(() => say('ready')); t.finished.then(() => say('FINISHED')); return t }
    new MutationObserver((ms) => { for (const m of ms) if (m.type === 'attributes' && m.attributeName === 'data-arriving') say(`arriving ${m.target.hasAttribute('data-arriving') ? 'on' : 'off'} ${m.target.className?.baseVal ?? m.target.className}`) }).observe(document, { subtree: true, attributes: true })
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 200) window.__t.push([Math.round(e.startTime), `long ${Math.round(e.duration)}`]) }).observe({ entryTypes: ['longtask'] }) } catch {}
  })
  await page.goto(`${base}/draft/${g}`); await wait(9000)
  await page.evaluate(() => { window.__t.length = 0; window.__from = performance.now() })
  await page.locator('button.t-main, button:has-text("Play")').last().click()
  await wait(1000); await page.waitForFunction(() => window.__t.some((x) => x[1] === 'FINISHED'), null, { timeout: 90000 }).catch(() => {})
  await wait(1500)
  console.log(g, size, await page.evaluate(() => window.__t.map(([t, w]) => `${t - Math.round(window.__from)} ${w}`).join('; ')))
  await close()
}
