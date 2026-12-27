const out = []
for (const size of ['desk', 'phone']) for (const seed of [19001, 19002, 19003, 19004]) { const p = await S.scene(size, seed, 'forge', 'ethos'); out.push(size + seed + ' ' + (await p.evaluate(() => [...document.querySelectorAll('.t-hand .t-card, .clk-item')].slice(0, 14).map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.left)}+${Math.round(r.width)}` }).join(' '))) + ' ' + (await S.close(p)) + p.wrong.splice(0).join('|')) }
return out.join('\n')
