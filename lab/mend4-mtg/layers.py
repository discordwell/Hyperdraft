import os
p=os.path.expanduser('~/lab/mend4-mtg/heavy.mjs');s=open(p).read()
a=s.index("await page.evaluate(() => { window.__w");
head=s[:a]
tail='''const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('DOM.getDocument', { depth: 0 }); let tree = []; cdp.on('LayerTree.layerTreeDidChange', ({ layers }) => { if (layers) tree = layers; });
await cdp.send('LayerTree.enable'); await act();
let was = 0; for (const t of (process.env.AT ?? '300,700').split(',').map(Number)) { await wait(t - was); was = t; const now = tree.slice(); const rows = [];
  for (const l of now) { if (!l.drawsContent && !l.paintCount) continue; let name = '?'; if (l.backendNodeId) try { const { node } = await cdp.send('DOM.describeNode', { backendNodeId: l.backendNodeId }); const c = (node.attributes ?? []); name = `${node.nodeName}.${c[c.indexOf('class') + 1] ?? ''}`; } catch { name = 'gone'; } rows.push([l.width * l.height / 1e3, `${Math.round(l.width)}x${Math.round(l.height)} ${l.transform ? 'T' : ' '} ${name.slice(0, 70)}`]); }
  rows.sort((a, b) => b[0] - a[0]); console.log(`-- at ${t}: ${rows.length} layers, ${(rows.reduce((a, r) => a + r[0], 0) / 1614).toFixed(1)} screens`); for (const [k, r] of rows.slice(0, +(process.env.N ?? 24))) console.log(`${String(Math.round(k)).padStart(6)}k ${r}`); }
await close();
'''
open(os.path.expanduser('~/lab/mend4-mtg/layers.mjs'),'w').write(head+tail)
