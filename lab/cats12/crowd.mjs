// crowd.mjs <name> [n,n,...]: how both bowls look with so many cats at them, at rest and sick, on a desk and a phone -> shots/crowd-<name>-<size>.png (one strip each)
import { open } from '~/tools/browse.mjs'
import { execFileSync } from 'node:child_process'
const [, , name, ns = '2,4,5,6'] = process.argv, id = '0000000000000c12', base = 'http://127.0.0.1:8795', dir = '~/lab/cats12/shots', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const only = process.env.ONLY
for (const size of only ? [only] : ['desk', 'phone']) {
  const { page, problems, close } = await open({ size, delay: 0, dir }); page.setDefaultTimeout(60000)
  await page.setViewportSize(size === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 })
  await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
  let n = 0, sick = false
  await page.route(`**/api/table/${id}*`, async (route) => {
    const r = await route.fetch(), p = await r.json()
    for (const { board: b } of p.steps ?? []) { if (!b?.you) continue
      const all = ['you', 'foe'].flatMap((w) => ['couch', 'sunbeam', 'bowl'].flatMap((q) => b[w][q])); if (all.length < 2 * n) continue
      let k = 0; for (const w of ['you', 'foe']) { for (const q of ['couch', 'sunbeam', 'bowl']) b[w][q] = []; b[w].bowl = all.slice(k, k + n); k += n; b[w].sunbeam = w === 'you' ? all.slice(2 * n) : []; Object.assign(b[w].counts, { couch: 0, sunbeam: b[w].sunbeam.length, bowl: n }); b[w].sick = sick; b[w].holds = sick ? n - 1 : Math.max(4, n) } }
    await route.fulfill({ response: r, json: p })
  })
  const cuts = size === 'phone' ? [['you', 0, 480, 200, 190], ['foe', 240, 40, 150, 130]] : [['you', 0, 520, 480, 280], ['foe', 780, 120, 380, 200]], files = []
  for (n of ns.split(',').map(Number)) for (sick of [false, true]) {
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.cats-veil:not([data-veils])', { state: 'attached' }); await wait(2500)
    for (const [w, x, y, wd, hg] of cuts) { const f = `${dir}/crowd-${name}-${size}-${w}-${n}${sick ? 's' : ''}.png`; await page.screenshot({ path: f, clip: { x, y, width: wd, height: hg } }); files.push([w, f]) }
  }
  for (const w of ['you', 'foe']) execFileSync('montage', [...files.filter(([q]) => q === w).map(([, f]) => f), '-tile', `${2 * Math.ceil(ns.split(',').length / 2)}x`, '-geometry', '+4+4', `${dir}/crowd-${name}-${size}-${w}.png`])
  console.log(size, (await problems()).join('\n')); await close()
}
