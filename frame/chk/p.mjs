// One click, then a second slow click on the very same point, on EVERYTHING of the board (things, places, own-touch parts, buttons on the board but not Undo/End). What was sent, by what?
import { start, wait, GAMES } from './lib.mjs'
const [, , size, ...only] = process.argv
const b = await start(size), { page } = b
for (const g of only.length ? only : GAMES) for (const [seed, depth, want] of [[21, 1, 'src'], [22, 9, 'src'], [23, 3, 'pick']]) try {
  let id = await b.make(g, seed, depth, want); if (!id) continue
  await b.go(id); const seen = new Set(); let pressed = 0, sent = []
  for (let k = 0; k < 90; k++) {
    const el = await page.evaluate((seen) => { const had = new Set(seen)
      for (const e of document.querySelectorAll('.t-play [data-thing]:not([data-ghost]), .t-play [data-place], .t-play [data-own-touch], .t-play button:not(.t-undo):not(.t-end), .t-play [data-move]')) {
        const key = (e.dataset.thing ? 'thing ' + e.dataset.thing : e.dataset.place ? 'place ' + e.dataset.place : e.dataset.move ? 'move ' + e.dataset.move : 'part ' + e.className + (e.closest('[data-thing]')?.dataset.thing ?? '') + e.textContent.slice(0, 20)); if (had.has(key)) continue
        const r = e.getBoundingClientRect(); if (r.width < 4) continue
        for (const [a, c] of [[.5, .5], [.2, .5], [.8, .5], [.5, .15], [.5, .9]]) { const x = r.left + r.width * a, y = r.top + r.height * c, u = document.elementFromPoint(x, y); if (u && e.contains(u) && (!e.dataset.place || u.closest('[data-thing],[data-place]') === e)) return { key, x, y, cls: String(e.className).slice(0, 60), name: (e.getAttribute('aria-label') ?? e.textContent).slice(0, 60) } } } return null }, [...seen])
    if (!el) break; seen.add(el.key); pressed++
    const hit = async (n) => { if (b.touch) await page.touchscreen.tap(el.x, el.y); else await page.mouse.click(el.x, el.y); await wait(n) }
    await hit(430); const n1 = b.posts.length; if (!n1) await hit(120); const n2 = b.posts.length
    if (n2) { sent.push(`${n1 ? 'ONE' : 'two'} [${el.key}] "${el.name}" .${el.cls} -> ${b.posts.join()}`); await b.go(id) }
    await page.keyboard.press('Escape'); await wait(30); const open = page.locator('.t-sheet-close, .t-sheet button[aria-label="Close"]'); if (await open.count()) await open.first().click().catch(() => {}); if (!b.touch) await page.mouse.move(3, 300)
  }
  console.log(g, size, seed, want, 'pressed', pressed, 'sent', sent.length); for (const s of sent.slice(0, 12)) console.log('    ', s)
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)) }
console.log('errors', b.errors); await b.close()
