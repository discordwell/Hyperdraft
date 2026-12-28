// Writes index.html: the page with the rules and its script inside it. node build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8')
const rules = read('rules.mjs').replace(/^export /gm, '')
const lesson = existsSync(join(here, 'lesson.js')) ? read('lesson.js') : ''
const out = read('page.html').replace('/*RULES*/', () => rules).replace('/*PAGE*/', () => read('page.js').replace('/*LESSON*/', () => lesson))
writeFileSync(join(here, 'index.html'), out); console.log('index.html', out.length)
