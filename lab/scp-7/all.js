const fs = await import('node:fs'); const cards = JSON.parse(fs.readFileSync('~/lab/scp-7/cards.json', 'utf8'))
for (const [phone, name] of [[true, 'all-phone'], [false, 'all-desk']]) { if (phone) await fresh(844, 560); else await mouse(1500, 640)
  await start(B, 'scp', 'regular', 9, 'graves', 'nightshift'); await wait(2500)
  await page().evaluate(async ([cards, phone]) => { const { Face } = await import('/src/table/games/scp/Face.tsx'); const R = (await import('/node_modules/.vite/deps/react.js')).default, D = (await import('/node_modules/.vite/deps/react-dom_client.js')).default
    const root = document.createElement('div'); root.style.cssText = `position:fixed;inset:0;z-index:99999;background:#2c5a55;overflow:hidden`; document.querySelector('.t-table').appendChild(root)
    const w = phone ? 82 : 140, h = R.createElement
    D.createRoot(root).render(h('div', { className: 'scp', 'data-phone': phone ? '' : undefined, style: { position: 'static', width: 'auto', height: 'auto' } }, h('div', { className: 't-hand scp-hand', style: { position: 'static', display: 'flex', flexWrap: 'wrap', width: '100%', height: 'auto' } }, cards.slice(-41).map((c) => h('div', { key: c.name, className: 't-hand-card', style: { position: 'relative', transform: 'none', width: w, height: w * 1.4, margin: 3, left: 0, top: 0 } }, h(Face, { id: c.name, card: c, size: 'hand' })))))) }, [cards, phone])
  await wait(5000); await shot(name) }
return problems().join('\n')
