// why.mjs <game[:phone]> <port> rest|held [selector to hover/hold]: which elements cost a render pass, by the reasons the compositor gives
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, wait = (ms) => new Promise((r) => setTimeout(r, ms)), [which, port, how = 'rest'] = process.argv.slice(2), [game, size] = which.split(':'), phone = size === 'phone'
const keep = readFileSync(`${T}/kept-${game}-7-4.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
const b = await chromium.launch(), c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
if (process.env.INIT) await p.addInitScript(process.env.INIT); await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } }, game)
await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000); if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS })
await p.mouse.move(4, 400); await wait(500)
if (how === 'held') { const r = await p.evaluate(() => { const e = document.querySelector('.t-hand-card[data-can=use]') ?? document.querySelector('.t-hand-card') ?? document.querySelector('.t-board [data-can=use][data-thing]'), r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + Math.min(60, r.height / 3) } }), v = p.viewportSize(); await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.move(v.width / 2, v.height / 2, { steps: 8 }); await wait(700) }
const cdp = await c.newCDPSession(p); let ev = []; cdp.on('Tracing.dataCollected', ({ value }) => ev.push(...value))
await cdp.send('LayerTree.enable'); let layers = []; cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers }); 
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['cc', 'viz', 'disabled-by-default-cc.debug', 'disabled-by-default-viz.quads', 'disabled-by-default-cc.debug.quads'], excludedCategories: ['*'] } })
const v = p.viewportSize(); for (let i = 0; i < 20; i++) { if (how === 'held') await p.mouse.move(v.width / 2 + i * 4, v.height / 2); await wait(20) }
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const names = {}; for (const e of ev) names[`${e.ph} ${e.name}`] = (names[`${e.ph} ${e.name}`] ?? 0) + 1
const snaps = ev.filter((e) => e.ph === 'O' && /LayerTreeHostImpl/.test(e.name)); 
if (process.env.RAW) { writeFileSync(`${process.env.HOME}/lab/smooth/raw.json`, JSON.stringify(snaps.at(-1) ?? names, null, 1)); console.log(Object.entries(names).filter(([k]) => /^O/.test(k))) }
const active = snaps.at(-1)?.args?.snapshot?.active_tree; const ls = active?.layers ?? []
const nodes = active?.property_trees?.effect_tree?.nodes ?? snaps.at(-1)?.args?.snapshot?.property_trees?.effect_tree?.nodes ?? []
const nameOf = async (backend) => { try { const { node } = await cdp.send('DOM.describeNode', { backendNodeId: backend }); const a = node.attributes ?? []; const i = a.indexOf('class'); return `${node.nodeName.toLowerCase()}.${(i >= 0 ? a[i + 1] : '').split(' ').slice(0, 2).join('.')}` } catch { return '?' } }
console.log(which, how, 'layers', layers.length, 'drawing', layers.filter((l) => l.drawsContent).length, 'megapixels', Math.round(layers.filter((l) => l.drawsContent).reduce((s, l) => s + l.width * l.height, 0) / 1e5) / 10, '| effect nodes', nodes.length, 'surfaces', nodes.filter((n) => n.has_render_surface || n.render_surface_reason !== undefined && n.render_surface_reason !== 'none').length)
const by = {}; for (const l of layers.filter((l) => l.drawsContent)) { const n = await nameOf(l.backendNodeId), r = (await cdp.send('LayerTree.compositingReasons', { layerId: l.layerId }).catch(() => ({ compositingReasons: [] }))).compositingReasonIds ?? []; const k = `${n} [${r.join(',')}]`; (by[k] ??= { n: 0, px: 0 }).n++; by[k].px += l.width * l.height }
for (const [k, o] of Object.entries(by).sort((a, b) => b[1].px - a[1].px).slice(0, Number(process.env.N ?? 25))) console.log(String(o.n).padStart(4), String((o.px / 1e6).toFixed(2)).padStart(7), 'Mpx', k)
const why = {}; for (const n of nodes) if (n.render_surface_reason !== undefined && String(n.render_surface_reason) !== 'none') { const e = n.element_id?.id_ ?? n.element_id; const k = `${n.render_surface_reason}`; (why[k] ??= []).push(n) }
console.log(Object.fromEntries(Object.entries(why).map(([k, v]) => [k, v.length]))); if (process.env.RAW) console.log(JSON.stringify(nodes.slice(0, 3)))
await b.close()
