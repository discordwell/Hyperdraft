// last.mjs <id> <size>: the last page of a finished match, and then "Play again", filmed
import { lab, wait } from './lab.mjs'
const [id, size] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
try { await l.go('/play/' + id, 7000); await l.shot('last-' + size)
  console.log(JSON.stringify(await l.p.evaluate(() => [...document.querySelectorAll('button, a')].map((b) => [b.textContent.slice(0, 24), Math.round(b.getBoundingClientRect().top)]).filter((x) => x[0]))))
  const b = l.p.getByRole('button', { name: /again/i }).first(); if (await b.count()) await l.film('again-' + size, async () => { await b.click() }, 3500, 1, 60)
} catch (e) { console.log(String(e).slice(0, 300)) }
console.log(l.wrong.slice(0, 4)); await l.end()
