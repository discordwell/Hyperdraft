// small.mjs <size> <path n>...: which words of a table are under 12 px as drawn
import { lab, wait } from './lab.mjs'
const API = 'http://127.0.0.1:8997', [size, ...at] = process.argv.slice(2)
for (const w of at) {
  const [m, n] = w.split(':'), r = await fetch(API + '/api/at', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: `~/lab/critic13/ids/${m}.json`, n: +n }) }).then((r) => r.json())
  const l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
  await l.go('/play/' + (r.id ?? r), 9000); await l.shot(`small-${m}-${n}-${size}`)
  console.log(w, JSON.stringify(await l.p.evaluate(() => {
    const out = {}
    for (const e of document.querySelectorAll('.t-play *')) {
      const t = [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim(); if (!t) continue
      const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || s.visibility === 'hidden' || +s.opacity < .1 || e.closest('[aria-hidden=true][hidden]')) continue
      let k = 1; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x), m = new DOMMatrix(c.transform); k *= Math.hypot(m.a, m.b); if (c.scale !== 'none') k *= parseFloat(c.scale) }
      const px = parseFloat(s.fontSize) * k; if (px < 12) { const key = `${(e.className?.baseVal ?? e.className) || e.parentElement.className} ${px.toFixed(1)}`; (out[key] ??= []).push(t.slice(0, 24)) }
    } return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.slice(0, 5)])) })))
  await l.end()
}
