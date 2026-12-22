s=open('~/tools/play.mjs').read()
def r(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,1)
r("import { open } from './browse.mjs'","import { open } from '~/tools/browse.mjs'")
r("const game_id = id\n","const game_id = id\nconst seen = async (t) => { await page.evaluate((i) => { const e = [...document.querySelectorAll('.t-hand [data-thing]')].find((x) => x.dataset.thing === i); if (e) { if (!e.hasAttribute('tabindex')) e.tabIndex = -1; e.focus({ preventScroll: true }); e.blur() } }, t); await wait(330) }\n")
r("  for (const id of ids) {\n","  for (const id of ids) {\n    await seen(id)\n")
r("  const from = m.source ? await thing(m.source) : null","  if (m.source) await seen(m.source)\n  const from = m.source ? await thing(m.source) : null")
r("  for (const p of await problems()) tell(p)\n}","  for (const p of await problems()) if (!p.startsWith('off the side')) tell(p) // the hand slides\n}")
open('/tmp/mclook/play3.mjs','w').write(s)
