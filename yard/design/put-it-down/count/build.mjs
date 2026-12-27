// Writes index.html: page.html with the rules and the page's script put inside.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const rules = read('rules.mjs').replace(/^export /gm, '')
writeFileSync(new URL('index.html', import.meta.url), read('page.html').replace('/*RULES*/', () => rules).replace('/*PAGE*/', () => read('page.js')))
console.log('index.html written')
