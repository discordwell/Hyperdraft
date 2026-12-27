import { lab, wait } from './lab.mjs'
const l = await lab('desk', { storage: { 'hyperdraft:table:intro': `["mtg"]` } })
await l.go('/draft/mtg', 0); await l.p.waitForSelector('.t-ways'); await wait(3000)
console.log(JSON.stringify(await l.p.evaluate(() => { const t = document.querySelector('.t-table'), d = document.querySelector('.t-door'), s = getComputedStyle(d); return [t.scrollHeight, t.clientHeight, d.getBoundingClientRect().height, s.padding, s.gap, s.gridTemplateRows, document.querySelector('.t-seat-face').getBoundingClientRect().height, document.querySelector('.t-door-picture').getBoundingClientRect().bottom, getComputedStyle(document.querySelector('.t-door-picture')).overflow, [...document.querySelectorAll('.t-door *')].map((e) => [e.className?.baseVal ?? e.className, Math.round(e.getBoundingClientRect().bottom)]).filter((x) => x[1] > 936).slice(0, 8)] })))
await l.end()
