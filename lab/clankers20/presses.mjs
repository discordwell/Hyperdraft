// presses.mjs <base> <desk|phone> <games,...|all> <rounds> [dir]: from the press at the door to the first moving picture of the match, one game after the other.
//   OLD=1: Clankers' crane says `data-arriving` again (as before 25 December). What the page waited for is named with how long it said so.
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs'; import { loadavg } from 'node:os'
const { chromium } = createRequire('~/tools/')('playwright'), [, , B, size, which, rounds = '1', DIR = '~/lab/clankers20/out/presses'] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const ALL = ['clankers', 'cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'finance', 'minecraft', 'kindling', 'draft'], games = which === 'all' ? ALL : which.split(',')
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), T = size === 'phone', [width, height] = T ? [390, 844] : [1728, 934]
for (let round = 1; round <= +rounds; round++) for (const game of games) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: T, isMobile: T, deviceScaleFactor: 1 }), page = await context.newPage(), cdp = await context.newCDPSession(page), wrong = []
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 200)))
  await page.addInitScript(({ game, old }) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [game]: null })); localStorage.setItem('hyperdraft:shelf:opened', 'true')
    const now = () => performance.timeOrigin + performance.now(), m = (window.__p = { press: 0, page: 0, turned: 0, faded: 0, says: {}, begins: {}, long: [] })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => m.long.push([performance.timeOrigin + e.startTime, e.duration]))).observe({ type: 'longtask' })
    addEventListener('click', (e) => { if (e.target.closest?.('button, a')) m.press = now() }, true)
    if (old) new MutationObserver(() => { const b = document.querySelector('.clk-begins'); if (b && b.hasAttribute('data-begins') !== b.hasAttribute('data-arriving')) b.toggleAttribute('data-arriving', b.hasAttribute('data-begins')) }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-begins'] })
    const name = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').filter(Boolean).slice(0, 2).join('.')}`, note = (o, sel) => { for (const e of document.querySelectorAll(sel)) { const n = name(e); (o[n] ??= [now(), 0])[1] = now() } }
    const look = () => { if (m.press && location.pathname.startsWith('/play')) {
      if (document.querySelector('.t-play')) { m.page ||= now(); if (!m.turned && !document.querySelector('.t-covered')) m.turned = now(); if (!m.faded && !document.documentElement.matches(':active-view-transition')) m.faded = now() }
      note(m.says, '[data-arriving]'); note(m.begins, '[data-begins]') } }
    setInterval(look, 10)
  }, { game, old: !!process.env.OLD && game === 'clankers' })
  const frames = []; cdp.on('Page.screencastFrame', (f) => { cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => 0); frames.push([f.metadata.timestamp * 1000, f.data]) })
  try {
    await page.goto(`${B}/draft/${game}`); let b = page.locator(game === 'draft' ? 'text=/deck that is ready/i' : '.t-ways .t-start, .t-door .t-start').first(); await b.waitFor({ timeout: 60000 }); await wait(3500)
    if (game === 'draft') { await (T ? b.tap() : b.click()); await wait(2500); b = page.locator('.t-start, .t-main').first(); await b.waitFor({ timeout: 20000 }); await wait(1500) }
    await page.evaluate(() => { window.__p.press = 0 })
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: T ? 260 : 640, maxHeight: 600, everyNthFrame: 1 }); await wait(300)
    const word = (await b.textContent())?.trim(); if (T) await b.tap({ noWaitAfter: true }); else { const r = await b.boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await wait(250); await page.mouse.down(); await wait(50); await page.mouse.up() }
    await page.waitForURL(/\/play\//, { timeout: 30000, waitUntil: 'commit' }); await wait(6000); await cdp.send('Page.stopScreencast')
    const m = await page.evaluate(() => window.__p), r = (n) => (n ? Math.round(n - m.press) : null), span = (o) => Object.entries(o).map(([n, [a, z]]) => `${n} ${r(a)}..${r(z)}`).join(', ')
    const dir = `${DIR}/${process.env.OLD ? 'old-' : ''}${game}-${size}-${round}`; mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/film.json`, JSON.stringify({ press: m.press, page: r(m.page), turned: r(m.turned), faded: r(m.faded) }))
    for (const [t, d] of frames) writeFileSync(`${dir}/${String(Math.round(t - m.press) + 10000).padStart(6, '0')}.jpg`, Buffer.from(d, 'base64'))
    console.log(`${process.env.OLD ? 'OLD ' : ''}${game} ${size} ${round} "${word}": board there ${r(m.page)}, turned ${r(m.turned)}, faded ${r(m.faded)} | arriving: ${span(m.says)} | begins: ${span(m.begins)} | long ${m.long.filter(([s, d]) => s > m.press && s < m.turned + 500 && d > 90).map(([s, d]) => `${r(s)}+${Math.round(d)}`).join(' ')} | load ${loadavg()[0].toFixed(0)} frames ${frames.length} ${wrong.join(' ; ')}`)
  } catch (e) { console.log(`${game} ${size} ${round}: FAILED ${String(e).slice(0, 300)} ${wrong.join(' ; ')}`); await page.screenshot({ path: `${DIR}-failed-${game}.png` }).catch(() => 0) }
  await context.close()
}
await browser.close()
