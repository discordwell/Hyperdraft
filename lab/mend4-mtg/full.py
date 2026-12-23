import os
p=os.path.expanduser('~/lab/mend4-mtg/heavy.mjs');s=open(p).read()
a=s.index("await page.evaluate(() => { window.__w");
tail='''if (process.env.ACT) { await act(); await wait(+process.env.ACT); }
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'all'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none;background:#fff'; document.body.append(d); d.animate([{ opacity: 0.004 }, { opacity: 0.012 }], { duration: 300, iterations: Infinity, direction: 'alternate' }); const s = document.createElement('style'); s.id = 'why'; document.head.append(s); });
const cdp = await page.context().newCDPSession(page); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value));
const measure = async (css) => { await page.evaluate((x) => { document.querySelector('#why').textContent = x; }, css); await wait(120); events = []; await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'cc,viz' }); await wait(350); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
  const d = events.filter((e) => e.ph === 'X' && e.name === 'DirectRenderer::DrawFrame').map((e) => (e.tdur ?? e.dur) / 1000).sort((x, y) => x - y); return d; };
const LIST = (process.env.LIST ?? '').split(';').filter(Boolean), base = [], got = {}; const q = (d) => { const s = [...d].sort((a, b) => a - b); return s[Math.floor(s.length / 4)] ?? NaN; }, mid = (d) => { const s = [...d].filter((x) => x === x).sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? NaN; };
let last = q(await measure(''));
for (let r = 0; r < +(process.env.R ?? 5); r++) for (const l of LIST) { const x = q(await measure(/[{]/.test(l) ? l : `${l}{display:none!important}`)), next = q(await measure('')); base.push(next); (got[l] ??= []).push(x / ((last + next) / 2)); last = next; }
console.log(`${scene} ${size}: a whole picture ${mid(base).toFixed(1)} ms, at best ${Math.min(...base).toFixed(1)}`); for (const [l, d] of Object.entries(got).sort((a, b) => mid(a[1]) - mid(b[1]))) console.log(`${((mid(d)) * 100).toFixed(0).padStart(5)}% without ${l}   (${d.map((x) => (x * 100).toFixed(0)).join(' ')})`);
await close();
'''
open(os.path.expanduser('~/lab/mend4-mtg/full.mjs'),'w').write(s[:a]+tail)
