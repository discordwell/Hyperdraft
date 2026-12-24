import { lab, wait } from './lab.mjs'
const l = await lab(process.argv[3] ?? 'desk', { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } }); await l.go('/play/' + process.argv[2], 3500)
console.log(await l.p.evaluate(() => { const e = document.querySelector('.mx-asked'); return e?.outerHTML.slice(0, 1500) + JSON.stringify([...e.querySelectorAll('*')].map((x) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); return [x.className, r.x | 0, r.y | 0, r.width | 0, r.height | 0, s.display, s.opacity] })) }))
await l.shot("dom-" + (process.argv[3] ?? "desk")); await l.end()
