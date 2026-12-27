// times.mjs <rows.json> [worktree]: how long each step with a long row takes on the page, by its own sums; the longest of each kind
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'
const T = process.argv[3] ?? '~/wt/clankers', require = createRequire(T + '/frontend/'), { build } = require('esbuild')
const src = `export { tellingOf } from '${T}/frontend/src/table/pace.ts'; export { beat } from '${T}/frontend/src/table/games/clankers/beat.ts'`
const out = `/tmp/clk15-times-${process.pid}.mjs`
await build({ stdin: { contents: src, resolveDir: T + '/frontend', loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', define: { 'import.meta.glob': 'GLOB', 'import.meta.env': 'ENV' }, banner: { js: 'const GLOB = () => ({}), ENV = {};' }, loader: { '.css': 'empty', '.json': 'json', '.png': 'empty', '.jpg': 'empty', '.webp': 'empty' }, external: ['react', 'react-dom', 'react/jsx-runtime'] })
const { tellingOf, beat } = await import(out)
const rows = JSON.parse(readFileSync(process.argv[2])), all = {}
for (const r of rows) {
  const steps = [{ n: 0, by: null, kind: 'start', source: null, targets: [], beats: [], placement: null, undoes: null, board: r.before }, { n: 1, by: r.by, kind: r.kind, source: r.source, targets: r.targets, beats: r.beats, placement: null, undoes: null, board: r.board }]
  const t = tellingOf(steps, 1, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 })
  const ms = t.beats.map((b) => Math.round(b * 1300)), kinds = {}
  t.inside.forEach(({ beat: b }) => { kinds[b.kind] = (kinds[b.kind] ?? 0) + 1 })
  ;(all[r.kind] ??= []).push({ ms: ms.reduce((a, b) => a + b, 0), n: ms.length, kinds, each: ms, says: t.inside.map((x) => x.beat.says), who: r.pair.join('-') + ' ' + r.seed + ' t' + r.turn, label: r.label, by: r.by })
}
for (const [k, v] of Object.entries(all)) {
  v.sort((a, b) => b.ms - a.ms); const ms = v.map((x) => x.ms).sort((a, b) => a - b)
  console.log(`${k}: ${v.length} steps, middle ${ms[ms.length >> 1]}, longest ${ms[ms.length - 1]}, over 3 s: ${ms.filter((x) => x > 3000).length}`)
  for (const x of v.slice(0, +(process.env.MANY ?? 4))) console.log('   ', x.ms, x.by, x.label, '|', x.who, JSON.stringify(x.kinds), x.each.join(' '), process.env.SAYS ? '\n        ' + x.says.join('\n        ') : '')
}
