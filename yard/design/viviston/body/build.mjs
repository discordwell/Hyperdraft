// node build.mjs: puts rules.mjs inside page.html and writes index.html, one file with nothing outside it.
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const rules = readFileSync(new URL('rules.mjs', here), 'utf8').replace(/^export /gm, '');
writeFileSync(new URL('index.html', here), readFileSync(new URL('page.html', here), 'utf8').replace('/*RULES*/', () => rules));
