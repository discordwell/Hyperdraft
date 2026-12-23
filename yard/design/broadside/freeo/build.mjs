// writes index.html: rules, page and style in one file, no network
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8')
const src = read('rules.mjs'), names = [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1])
const rules = `const T = (() => {\n${src.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} }\n})()`
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Kick</title>
<style>${read('page.css')}</style></head>
<body>${read('page.html')}<script>
'use strict'
${rules}
${read('art.js')}
${read('page.js')}
</script></body></html>`
writeFileSync(join(here, 'index.html'), html)
console.log('index.html', Math.round(html.length / 1024), 'KB')
