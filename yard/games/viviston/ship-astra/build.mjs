import fs from 'node:fs'
import path from 'node:path'
import ts from '/home/user/Hyperdraft/yard/node_modules/.pnpm/typescript@7.0.2/node_modules/typescript/lib/typescript.js'
const root = path.dirname(new URL(import.meta.url).pathname)
for (const file of ['index.ts', 'bench.ts']) {
  const src = fs.readFileSync(path.join(root, file), 'utf8')
  const out = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, sourceMap: false }, fileName: file }).outputText
  fs.writeFileSync(path.join(root, file.replace(/\.ts$/, '.js')), out)
}
console.log('built ship-astra')
