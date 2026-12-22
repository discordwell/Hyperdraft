import { open } from '~/tools/browse.mjs'
const [,, size='desk', port='8301'] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0, dir: '/tmp/finb/shots' })
const base = `http://127.0.0.1:${port}`
await page.goto(base + '/draft'); await page.evaluate(() => { const at = Date.now(); const last = (n, w) => Array.from({ length: n }, (_, i) => ({ id: 'x' + n + i, at: at - 1e6 * (n - i), won: +(i % 3 !== w), lost: +(i % 3 === w) }))
  localStorage.setItem('hyperdraft:table:record', JSON.stringify({ finance: { matches: { hard: { played: 14, won: 6, lost: 8, streak: 2, best: 4, last: last(10, 0) }, regular: { played: 9, won: 7, lost: 2, streak: 1, best: 5, last: last(9, 1) } }, runs: {}, guests: { Claude: { played: 3, won: 1, lost: 2, streak: 0, best: 1, last: last(3, 1) } }, decks: {} } })) })
await page.goto(base + (process.env.AT ?? '/table/finance')); await page.waitForTimeout(4000); await shot('door-' + size); console.log(page.url(), await problems()); await close()
