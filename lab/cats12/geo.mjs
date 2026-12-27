import { build } from '~/wt/cats/frontend/node_modules/esbuild/lib/main.js'
await build({ stdin: { contents: "export * from './layout'; export { frameOf } from './paint/cat'", resolveDir: '~/wt/cats/frontend/src/table/games/cats', loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/cats12-geo.mjs', logLevel: 'error' })
const { layoutOf, seats, frameOf } = await import('/tmp/cats12-geo.mjs')
const all = ['kevin', 'tabitha', 'phantom', 'bun', 'brigadier', 'cinnamon', 'knives', 'twin', 'dinners', 'tufts', 'mittens', 'pillow']
for (const [w, h] of [[1728, 934], [390, 844], [360, 596]]) { const at = layoutOf(w, h); console.log(w, h, 's', at.s.toFixed(2), 'win', at.win.x, at.win.w)
  for (const who of ['you', 'foe']) { const L = who === 'you' ? 0 : at.win.x, R = who === 'you' ? at.W : at.win.x + at.win.w; console.log(' ', who, 'bowl', at[who].bowl, 'sign', at[who].signs.bowl, at[who].sign)
    for (const sick of [false, true]) { let l = 1e9, r = -1e9, wl, wr
      for (let n = 1; n <= 7; n++) for (let f = 0; f < all.length; f++) { const ids = Array.from({ length: n }, (_, i) => all[(f + i) % all.length])
        seats(at[who], 'bowl', ids, (x) => x, sick).forEach((s, i) => { const { box: [bx, , bw], size } = frameOf(ids[i], s.pose), z = s.u * at.s * size, x0 = s.x + (s.flip ? -bx - bw : bx) * z, x1 = x0 + bw * z; if (x0 - L < l) [l, wl] = [x0 - L, `${ids[i]} ${i}/${n} ${s.pose}`]; if (R - x1 < r || r < -1e8) [r, wr] = [R - x1, `${ids[i]} ${i}/${n} ${s.pose}`] }) }
      console.log('   ', sick ? 'sick' : 'eat ', 'left room', Math.round(l), wl, '| right room', Math.round(r), wr) } } }
