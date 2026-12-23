// prof.mjs <port> <game[:size]>   what the page does between Play and the table
import { open } from '~/tools/browse.mjs'
const [, , port, what] = process.argv, [g, size = 'desk'] = what.split(':'), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size })
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp', 'cats'])))
await page.goto(`${base}/draft/${g}`); await wait(8000)
const cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start')
await page.locator('button.t-main, button:has-text("Play")').last().click(); await wait(5000)
const { profile } = await cdp.send('Profiler.stop'), self = new Map(), by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map()
for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id)
profile.samples.forEach((id, i) => { const n = by.get(id), k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`; const p = by.get(up.get(id)), pk = p ? p.callFrame.functionName || '(anon)' : ''; const kk = `${k} < ${pk}`; self.set(kk, (self.get(kk) ?? 0) + profile.timeDeltas[i] / 1000) })
console.log([...self].sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, ms]) => `${ms.toFixed(0)} ms  ${k}`).join('\n')); await close()
