import { build } from '~/wt/cats/frontend/node_modules/esbuild/lib/main.js'
await build({ stdin: { contents: "export * from './layout'; export { frameOf } from './paint/cat'", resolveDir: '~/wt/cats/frontend/src/table/games/cats', loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/cats12-heads.mjs', logLevel: 'error' })
const { layoutOf, seats, frameOf } = await import('/tmp/cats12-heads.mjs')
const all = ['tabitha', 'bun', 'brigadier', 'kevin', 'phantom', 'dinners', 'tufts']
for (const [w, h] of [[1728, 894], [390, 800]]) { const at = layoutOf(w, h)
  for (const who of ['you', 'foe']) { const b = at[who].bowl, g = at[who].signs.bowl, H = at[who].sign, L = who === 'you' ? 0 : at.win.x, R = who === 'you' ? at.W : at.win.x + at.win.w
    console.log(w, who, 'bowl', Math.round(b.x), Math.round(b.y), 'w', b.w, 'sign', Math.round(g.x), Math.round(g.y), 'high', H)
    for (const n of [4, 6]) seats(at[who], 'bowl', all.slice(0, n), (x) => x).forEach((s, i) => { const f = frameOf(all[i], s.pose), z = s.u * at.s * f.size, m = s.flip ? -1 : 1
      let x0 = s.x + (s.flip ? -f.box[0] - f.box[2] : f.box[0]) * z, d = Math.max(0, L - x0) - Math.max(0, x0 + f.box[2] * z - R)
      console.log(`  ${n}: ${i} ${s.pose} feet ${Math.round(s.x + d)},${Math.round(s.y)} box ${Math.round(x0 + d)}..${Math.round(x0 + d + f.box[2] * z)} head ${Math.round(s.x + d + m * f.head[0] * z)},${Math.round(s.y + f.head[1] * z)} r ${Math.round(34 * z)} moved ${Math.round(d)}`) }) } }
