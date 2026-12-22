import { readFileSync, writeFileSync } from 'node:fs'
const root = new URL('.', import.meta.url).pathname
const shell = new URL('../../../../packages/shell/', import.meta.url).pathname
const { build } = await import(shell + 'node_modules/vite/dist/node/index.js')
const result = await build({
  configFile: false,
  logLevel: 'error',
  root,
  resolve: { alias: { three: shell + 'node_modules/three/build/three.module.js' } },
  build: { write: false, lib: { entry: root + 'main-src.js', formats: ['iife'], name: 'broadside' }, minify: true }
})
const output = Array.isArray(result) ? result[0].output[0].code : result.output[0].code
const template = readFileSync(root + 'page.html', 'utf8')
const html = template.replace('<script></script>', () => `<script>${output.replaceAll('</script', '<\\/script')}</script>`)
writeFileSync(root + 'index.html', html)
console.log(`bundled ${output.length} bytes`)
