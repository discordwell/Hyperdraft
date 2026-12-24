// stills.mjs PORT TAG SIZE SEED...   one picture of each scene, and what of the Traders lies on the counts
import { open } from '~/lab/fin19/browse.mjs'
const [, , port, tag, size, ...seeds] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size, delay: 0 }); page.setDefaultTimeout(60000)
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:finance:attacked', 'true') })
for (const seed of seeds) {
  const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: +seed, deck: 'The Deep End', foe_deck: 'Bull Run' }) })).json()
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await page.waitForTimeout(+(process.env.WAIT ?? 2500))
  await shot(`${tag}-${size}-${seed}`)
  const over = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) }, hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1
    const counts = [...document.querySelectorAll('.fi-their-cash, .fi-their .fi-pile, .fi-bunch span, .fi-till .fi-cash, .fi-banner b, .fi-capital, .fi-flag-cloth, .fi-pays, .fi-till .fi-pile, .fi-grave .fi-pile, .fi-hand .t-hand-card')].map((e) => [e.className?.baseVal ?? e.className, r(e)])
    const them = [...document.querySelectorAll('.fi-trader')].flatMap((t) => [...t.querySelectorAll('.fi-drawn, .fi-gear, .fi-row')].map((e) => [t.getAttribute('aria-label').split(',')[0] + ' ' + e.className, r(e)]))
    return { hits: counts.flatMap(([c, a]) => them.filter(([, b]) => hit(a, b)).map(([t, b]) => `${c} ${a} < ${t} ${b}`)), their: counts.filter(([c]) => /their|pile/.test(c)).map((c) => c.join(' ')) }
  })
  console.log(tag, size, seed, over.hits.length, '\n   ' + over.hits.slice(0, 14).join('\n   '), '\n   ', over.their.join(' | '))
}
await close()
