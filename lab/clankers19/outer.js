const o = []
for (const size of ['desk', 'phone']) for (const n of [19040, 19041, 19042]) { const p = await S.scene(size, n, 'mirth', 'bulwark'); o.push((p.wrong ?? []).join('|')) }
return o.join(' ')
