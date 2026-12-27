s=open('~/lab/m9/m.mjs').read()
s=s.replace("else await film(page, { ms: +ms, step: +step, name, act: go });","""else if (process.env.WAY) { // where what is held up and what hangs is, every `step` ms
  const rows = [], look = () => page.evaluate(() => [['up', '.t-announce-card .t-announce-face'], ['hangs', '.ty-item:not(.t-moving *), .mx-hangs .t-announce-face'], ['goes', '.t-moving > .ty-item, .t-moving > .t-goes-on, .ty-blows > .ty-item']].flatMap(([k, q]) => [...document.querySelectorAll(q)].filter((e) => k !== 'up' || !e.closest('.mx-hangs')).map((e) => { const r = e.getBoundingClientRect(); return `${k} ${(r.x + r.width / 2).toFixed(1)},${(r.y + r.height / 2).toFixed(1)} w${e.offsetWidth ? (r.width).toFixed(0) : 0}`; })).join(' | '));
  await film(page, { ms: +ms, step: +step, name, act: go, nopic: !process.env.PIC, each: async () => rows.push(await look()) });
  rows.forEach((r, i) => r && console.log(String(i * +step).padStart(5), r));
} else await film(page, { ms: +ms, step: +step, name, act: go });""")
open('~/lab/m9/m.mjs','w').write(s)
v=open('~/lab/m9/vt.mjs').read()
v=v.replace("act, each })","act, each, nopic })").replace("    await page.screenshot({ path: `${out}","    if (!nopic) await page.screenshot({ path: `${out}")
open('~/lab/m9/vt.mjs','w').write(v)
