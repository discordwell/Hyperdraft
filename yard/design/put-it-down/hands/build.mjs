// Writes index.html: the page with the rules and the lesson inside.
import { readFileSync, writeFileSync } from 'node:fs'
const at = (f) => new URL(f, import.meta.url)
const rules = readFileSync(at('rules.mjs'), 'utf8').replace(/^export /gm, '')
writeFileSync(at('index.html'), readFileSync(at('page.html'), 'utf8').replace('/*RULES*/', () => rules).replace('/*LESSON*/', () => readFileSync(at('lesson.js'), 'utf8')))
console.log('index.html written')
