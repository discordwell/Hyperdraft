// Writes index.html: rules.mjs, art.js and page.js put into page.html. node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const names = [];
const rules = read('rules.mjs').replace(/^export (const|function) (\w+)([^\n]*)/gm, (_, kind, name, rest) => {
  names.push(name);
  if (kind === 'const') for (const m of rest.matchAll(/, ([A-Z]+) = /g)) names.push(m[1]);
  return `${kind} ${name}${rest}`;
});
const parts = { RULES: `const R = (() => {\n${rules}\nreturn { ${names.join(', ')} };\n})();`, ART: read('art.js'), PAGE: read('page.js') };
const html = read('page.html').replace(/\/\*(RULES|ART|PAGE)\*\//g, (_, k) => parts[k].replaceAll('</script', '<\\/script'));
writeFileSync(new URL('index.html', import.meta.url), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);
