const count = () => page.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2800)); return Math.round(n / 2.5 * 10) / 10 })
const out = {}
const seed = async (n) => page.evaluate(async (s) => (await (await fetch('/api/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed: s }) })).json()).id, n)
const probe = async (name) => {
  out[name] = await count()
  const css = { nocloth: '.dr-cloth{display:none}', nolight: '.dr-light{display:none}', noboth: '.dr-light,.dr-cloth{display:none}', nopanes: '.dr-glass canvas{visibility:hidden}', noglass: '.dr-glass canvas{display:none}', nofilter: '*{filter:none!important}' }
  for (const [k, v] of Object.entries(css)) { const h = await page.addStyleTag({ content: v }); await wait(500); out[name + ' ' + k] = await count(); await h.evaluate((e) => e.remove()); }
}
await page.goto('http://localhost:8272/draft/draft'); await wait(4000); await probe('door')
const id = await seed(3)
await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(3000); await page.locator('.dr-go').click(); await wait(4000); await probe('pack')
return out
