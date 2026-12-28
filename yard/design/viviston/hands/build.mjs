// Writes index.html: the page, the rules and the drawing in one file.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const names = [...read('rules.mjs').matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
const first = read('rules.mjs').match(/^export const (HANDS.*);$/m)[1].split(',').map((x) => x.split('=')[0].trim());
const rules = `const R=(()=>{${read('rules.mjs').replace(/^export /gm, '')}\nreturn {${[...new Set([...first, ...names])].join(',')}}})();`;
writeFileSync(new URL('index.html', import.meta.url), read('page.html').replace('/*CODE*/', () => `${rules}\n${read('page.js')}`));
