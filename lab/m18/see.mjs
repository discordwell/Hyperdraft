// see.mjs <what> <desk|phone|side> <tag> [act...]   what: a kept match "id:n", "full:seed:n", or a scene of scenes.mjs; pictures of it, and what of each creature can be seen and touched
import { lab, wait } from './lab.mjs'
import { SCENES } from './scenes.mjs'
const API = 'http://127.0.0.1:8997', [what, size = 'desk', tag = 'now'] = process.argv.slice(2)
const post = (u, b) => fetch(API + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json())
const full = /^full:(\d+):(\d+)(f?)$/.exec(what), kept = /^([0-9a-f]{16}):(\d+)$/.exec(what)
const got = full ? await post('/api/full', { seed: +full[1], n: +full[2], flip: !!full[3] }) : kept ? await post('/api/at', { path: `~/lab/critic13/ids/${kept[1]}.json`, n: +kept[2] }) : await post('/api/lay', SCENES[what].lay)
const id = got.id ?? got, n = `${tag}-${what.replace(/:/g, '-')}-${size}`
if (!/^[0-9a-f]{16}$/.test(id)) { console.log('no match', got); process.exit(1) }
const l = await lab(size, { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } })
/** Of every creature: how much of its picture is in sight and not under another, by touching a net of points. */
export const census = () => [...document.querySelectorAll('.ty-fig:not([data-ghost])')].map((f) => {
  const r = f.getBoundingClientRect(), id = f.dataset.thing, N = 12; let own = 0, all = 0
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = r.x + r.width * (i + .5) / N, y = r.y + r.height * (j + .5) / N; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { all++; continue } all++; const e = document.elementFromPoint(x, y); if (e?.closest('[data-thing]')?.dataset.thing === id) own++ }
  const p = document.querySelector(`.ty-plate[data-of="${CSS.escape(id)}"]`), t = p?.querySelector('.ty-pt')?.getBoundingClientRect(), name = p?.querySelector('.ty-called')?.textContent
  return { id, who: f.closest('[data-who]')?.dataset.who, name: f.getAttribute('aria-label') ?? '', w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x + r.width / 2), y: Math.round(r.bottom), seen: Math.round(100 * own / all), px: Math.round(Math.sqrt(own / all * r.width * r.height)), pt: t && [Math.round(t.x), Math.round(t.y), Math.round(t.width), Math.round(t.height)], called: name ?? null }
})
try {
  await l.go('/play/' + id, 7000); await l.shot(n)
  const acts = process.argv.slice(5); let i = 1
  const fig = async (name, n = 0) => { const all = await l.p.locator('.ty-fig:not([data-ghost])').all(); let hit = []; for (const f of all) if ((await f.getAttribute('aria-label') ?? '').startsWith(name)) hit.push(f); if (!hit[n]) throw new Error('nobody called ' + name); const id = await hit[n].getAttribute('data-thing'), r = await l.p.locator(`.ty-plate[data-of="${id}"] .ty-pt`).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
  const card = async (name) => { for (const f of await l.p.locator('.t-hand [data-thing]').all()) if ((await f.getAttribute('aria-label') ?? '').startsWith(name)) { const r = await f.boundingBox(); return [r.x + r.width / 2, r.y + 40] } throw new Error('not in the hand ' + name) }
  const W = l.p.viewportSize()
  for (const a of acts) { const [, verb, who, nth, to, tn] = /^(send|play|hold|block|tap):([^>#]+)#?(\d*)(?:>([^#]+)#?(\d*))?$/.exec(a) ?? []
    if (verb === 'send') await l.drag(await fig(who, +nth), [W.width / 2, W.height * .42])
    else if (verb === 'play' || verb === 'hold') await l.drag(await card(who), to ? await fig(to, +tn) : [W.width / 2, W.height * .55], { drop: verb === 'play' })
    else if (verb === 'block') await l.drag(await fig(who, +nth), await fig(to, +tn))
    else if (verb === 'tap') await l.tap(await fig(who, +nth))
    else if (/^\d+$/.test(a)) await wait(+a); else await l.p.locator(`button:has-text("${a}")`).first().click({ timeout: 5000 }); await wait(1800); await l.shot(`${n}-${i++}`) }
  const c = await l.p.evaluate(census); for (const o of c) console.log(JSON.stringify(o))
  console.log('least px in sight', Math.min(...c.map((o) => o.px)), 'without a name', c.filter((o) => !o.called).length, 'of', c.length)
} catch (e) { console.log(n, String(e).slice(0, 400)); await l.shot(n + '-x').catch(() => {}) }
await l.end()
