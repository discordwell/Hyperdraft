// rec.mjs <port> <name> [css file]: the door with a record: one lost on Hard; ten with a streak and a guest
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [, , port, name, css] = process.argv, L = (s) => [...s].map((c, i) => ({ id: `m${i}`, at: 1.76e12 + i, won: c === 'w' ? 1 : 0, lost: c === 'l' ? 1 : 0 }))
const T = (s, streak) => ({ played: s.length, won: [...s].filter((c) => c === 'w').length, lost: [...s].filter((c) => c === 'l').length, streak, best: 3, last: L(s) })
const kinds = { one: { matches: { hard: T('l', 0) }, runs: {}, guests: {}, decks: {} }, oner: { matches: { regular: T('l', 0) }, runs: {}, guests: {}, decks: {} }, ten: { matches: { hard: T('lwlwwlwwww', 4) }, runs: {}, guests: { Claude: { name: 'Claude', won: 2, lost: 1, at: 1.76e12 } }, decks: { 'Snack Rush': { hard: 4 }, 'Couch Empire': { hard: 1, regular: 2 } } } }
const sizes = (process.env.SIZES ?? '1728x934,1280x720,390x844,390x664,844x390').split(',')
for (const size of sizes) for (const kind of (process.env.KINDS ?? 'one,ten').split(',')) {
  const [width, height] = size.split('x').map(Number), { page, context, close } = await open({ size: width < 900 ? 'phone' : 'desk', delay: 0 })
  await page.setViewportSize({ width, height })
  await page.addInitScript((r) => { localStorage.setItem('hyperdraft:table:record', JSON.stringify({ cats: r })); localStorage.setItem('hyperdraft:table:intro', '["cats"]') }, kinds[kind])
  await page.goto(`http://127.0.0.1:${port}/draft/cats`); await page.waitForSelector('.t-start'); if (css) await page.addStyleTag({ content: readFileSync(css, 'utf8') }); await page.waitForTimeout(3500)
  await page.screenshot({ path: `shots/${name}-${kind}-${size}.png` })
  console.log(size, kind, await page.evaluate(() => { const b = document.querySelector('.t-door-record')?.getBoundingClientRect(); return b && [b.x, b.y, b.width, b.height].map(Math.round).join(' ') }))
  await close()
}
