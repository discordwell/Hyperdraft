// Writes index.html: page.html with the rules inside it.  node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const at = (f) => new URL(f, import.meta.url);
const rules = readFileSync(at('rules.mjs'), 'utf8').replace(/^export /gm, '');
writeFileSync(at('index.html'), readFileSync(at('page.html'), 'utf8').replace('/*RULES*/', () => rules));
