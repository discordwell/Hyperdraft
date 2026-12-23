import re
s=open('/tmp/kin6/web/trace.mjs').read()
s=s.replace("const [x0, y0] = await box(from); await p.mouse.move(x0, y0); await wait(300)","const [x0, y0] = await box(from); await p.mouse.move(x0, y0); await wait(300); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start')")
s=s[:s.index("await cdp.send('Tracing.start'")]+s[s.index("if (to === 'tap')"):s.index("await wait(+ms)")]+'''await wait(+ms); const { profile: P } = await cdp.send('Profiler.stop')
const node = new Map(P.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children ?? []) up.set(c, n.id)
const name = (n) => `${n.callFrame.functionName || '?'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`
const self = {}, all = {}; P.samples.forEach((id, i) => { const d = P.timeDeltas[i] / 1000, seen = new Set(); let n = node.get(id); if (/idle|program/.test(n.callFrame.functionName)) return; self[name(n)] = (self[name(n)] ?? 0) + d; for (let k = id; k !== undefined; k = up.get(k)) { const x = name(node.get(k)); if (!seen.has(x)) { seen.add(x); all[x] = (all[x] ?? 0) + d } } })
for (const [t, o] of [['itself', self], ['with all it calls', all]]) { console.log(t); for (const [k, v] of Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, t === 'itself' ? 14 : 45)) console.log(String(Math.round(v)).padStart(6), k) }
await b.close()
'''
open('/tmp/kin6/web/prof.mjs','w').write(s)
