// skip.mjs: a press skips the cloth; with less motion there is none; a match that does not come takes it away
import { lab, wait } from './lab.mjs'
for (const how of ['press', 'calm', 'fails']) {
  const l = await lab('desk', { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
  try {
    if (how === 'calm') await l.p.emulateMedia({ reducedMotion: 'reduce' })
    if (how === 'fails') await l.p.route('**/api/**', (r) => (r.request().method() === 'POST' ? r.abort() : r.continue()))
    await l.go('/draft/mtg', 0); await l.p.waitForSelector('.t-ways', { timeout: 60000 }); await wait(5000)
    await l.p.evaluate(() => { const t0 = performance.now(); window.__s = []; let last = ''; const f = () => { const e = document.querySelector('.ty-fore'), s = `${e ? (e.hasAttribute('data-gone') ? 'goes' : 'hangs') : 'none'} ${document.querySelector('.ty-table,.t-board,.ty') ? 'table' : ''} ${document.querySelector('.t-door') ? 'door' : ''} ${document.querySelector('.t-door [role=alert]')?.textContent ?? ''}`; if (s !== last) window.__s.push([Math.round(performance.now() - t0), last = s]); requestAnimationFrame(f) }; f() })
    const b = l.p.locator('.t-ways').first().getByRole('button', { name: 'Regular', exact: true })
    await b.click(); if (how === 'press') { await wait(250); await l.p.mouse.click(860, 300) }
    await wait(how === 'fails' ? 4000 : 6000)
    console.log(how, JSON.stringify(await l.p.evaluate(() => window.__s)), l.p.url().replace(/^https?:\/\/[^/]+/, ''))
    await l.shot(`skip-${how}`)
  } catch (e) { console.log(how, String(e).slice(0, 300)) }
  await l.end()
}
