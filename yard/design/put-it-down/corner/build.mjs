// Writes index.html: page.html with rules.mjs inside it.
import { readFileSync, writeFileSync } from 'node:fs'
const here = (f) => new URL(f, import.meta.url), rules = readFileSync(here('rules.mjs'), 'utf8').replace(/^export /gm, '')
writeFileSync(here('index.html'), readFileSync(here('page.html'), 'utf8').replace('/*RULES*/', () => rules))
