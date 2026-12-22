import { execFileSync } from 'node:child_process'
import path from 'node:path'
const root = path.dirname(new URL(import.meta.url).pathname)
const tsc = '/home/user/Hyperdraft/yard/node_modules/.pnpm/typescript@7.0.2/node_modules/typescript/lib/tsc.js'
execFileSync(process.execPath, [tsc, '--ignoreConfig', '--target', 'ES2022', '--module', 'ESNext', '--moduleResolution', 'bundler', '--skipLibCheck', '--noCheck', '--outDir', root, path.join(root, 'index.ts'), path.join(root, 'bench.ts')], { stdio: 'inherit' })
console.log('built ship-astra')
