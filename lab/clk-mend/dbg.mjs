import { open } from '~/tools/browse.mjs'
const [, , port, id, size = 'desk'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size, delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500)
const p = await (await fetch(`${base}/api/table/${id}?since=-1`)).json(), b = p.steps.at(-1).board, r = b.you.robots.find((x) => b.cards[x].held_by)
const f = await page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i), q = e.getBoundingClientRect(); for (const [a, c] of [[.5, .55], [.5, .3], [.3, .4], [.7, .4], [.5, .8]]) { const x = q.left + q.width * a, y = q.top + q.height * c, u = document.elementFromPoint(x, y); if (u?.closest('[data-thing]') === e) return { x, y, can: e.dataset.can } } return { none: [...document.elementsFromPoint(q.left + q.width / 2, q.top + q.height * .55)].slice(0, 5).map((u) => String(u.className?.baseVal ?? u.className)) } }, r)
console.log(r, JSON.stringify(f))
await page.evaluate(() => { window.__log = []; for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'dragstart', 'lostpointercapture']) window.addEventListener(t, (e) => window.__log.push(Math.round(performance.now()) + ' ' + t + ':' + e.pointerId + ':' + e.button + ':' + Math.round(e.clientX) + ':' + (e.target.closest?.('[data-thing]')?.dataset.thing ?? String(e.target.className?.baseVal ?? e.target.className))), true)
  new MutationObserver((l) => { for (const m of l) for (const n of [...m.addedNodes, ...m.removedNodes]) if (n.className === 't-note') window.__log.push(Math.round(performance.now()) + ' note ' + n.textContent + (m.addedNodes.length ? ' +' : ' -')) }).observe(document.body, { childList: true, subtree: true }) })
if (f.x) {
  if (size === 'phone') { await page.touchscreen.tap(f.x, f.y) } else { await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 3; i++) { await page.mouse.move(f.x - 60 * i, f.y) } }
  await wait(100); console.log('said', await page.evaluate(() => document.querySelector('.t-note')?.textContent)); await shot(`dbg-${size}`); await page.mouse.up()
}
console.log(await page.evaluate(() => window.__log.join('\n'))); await close()
