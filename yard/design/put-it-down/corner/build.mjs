// Writes index.html: page.html with rules.mjs and lesson.mjs inside it.
import { readFileSync, writeFileSync } from 'node:fs'
const here = (f) => new URL(f, import.meta.url), rules = ['rules.mjs', 'lesson.mjs'].map((f) => readFileSync(here(f), 'utf8').replace(/^export |^import .*\n/gm, '')).join('')
writeFileSync(here('index.html'), readFileSync(here('page.html'), 'utf8').replace('/*RULES*/', () => rules))
