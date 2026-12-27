import { createRequire } from 'module'
import { execSync } from 'child_process'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const f = process.env.HOME + '/wt/cats/frontend'
execSync(`cd ${f} && npx esbuild src/table/games/cats/paint/jobs.ts --bundle --format=iife --global-name=J --outfile=/tmp/cats-j.js 2>&1; npx esbuild src/table/games/cats/layout.ts --bundle --format=iife --global-name=Y --outfile=/tmp/cats-y.js 2>&1`)
const b = await chromium.launch(), p = await (await b.newContext()).newPage()
await p.goto('about:blank'); await p.addScriptTag({ path: '/tmp/cats-j.js' }); await p.addScriptTag({ path: '/tmp/cats-y.js' })
const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start')
const room = process.argv[2] === 'room'
console.log(await p.evaluate((room) => { const out = {}, at = Y.layoutOf(1728, 894); const jobs = room ? ['room', 'lap', 'hedge'].map((what) => ({ what, at, px: 1 })).concat({ what: 'curtain', w: 84, h: 438, px: 1, flip: false }, { what: 'bowl', fill: 1, sick: false, px: 1.5 }, { what: 'sign', name: 'basket', px: 1 }) : [['biscuit', 'sit'], ['knives', 'loaf'], ['pomf', 'sprawl'], ['brigadier', 'sit'], ['tabitha', 'dangle'], ['kevin', 'curl']].map(([key, pose]) => ({ what: 'cat', key, pose, mood: 'up', px: 1.5 }))
  for (const j of jobs) { const t = performance.now(); const s = J.paint(j); s.body.getContext('2d').getImageData(0, 0, 1, 1); out[j.key ?? j.what] = Math.round(performance.now() - t) } return out }, room))
const { profile } = await cdp.send('Profiler.stop'); const self = {}; const dt = profile.timeDeltas; const by = new Map(profile.nodes.map((n) => [n.id, n]))
profile.samples.forEach((s, i) => { const n = by.get(s), k = n.callFrame.functionName + ':' + n.callFrame.lineNumber; self[k] = (self[k] ?? 0) + dt[i] / 1000 })
for (const [k, t] of Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log(t.toFixed(0).padStart(6), k)
await b.close()
