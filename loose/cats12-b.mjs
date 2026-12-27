import { build } from '~/wt/cats/frontend/node_modules/esbuild/lib/main.js'
const code = `import { layoutOf, seats } from './layout'; import { bodyOf } from './Drawn'; import { frameOf } from './paint/cat';
const at = layoutOf(1728, 894);
for (const k of ['penumbra','twin','kevin','bun','eclipse','tabitha','large','snuggles']) { try { const [s] = seats(at.you, 'bowl', [k], (i) => i); console.log(k, JSON.stringify(s), JSON.stringify(bodyOf(k, s.pose, s.u * at.s, s.flip)), JSON.stringify(frameOf(k, s.pose).box), frameOf(k, s.pose).size) } catch (e) { console.log(k, String(e).slice(0,80)) } }`
await build({ stdin: { contents: code, resolveDir: '~/wt/cats/frontend/src/table/games/cats', loader: 'ts' }, bundle: true, platform: 'node', format: 'esm', outfile: '/tmp/cats12-b.out.mjs', logLevel: 'error', external: ['react', 'react-dom'] })
