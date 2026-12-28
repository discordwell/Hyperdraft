// node build.mjs : writes index.html, the toy as one file.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const rules = read('rules.mjs').replace(/^export /gm, '');
const page = read('page.js').replace(/^import .*$/gm, '');
writeFileSync(new URL('index.html', import.meta.url), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Blur</title><style>${read('page.css')}</style></head><body>
<canvas id="c"></canvas>
<div id="menu"></div><div id="teach"><span></span><button>Skip</button></div>
<div class="do"><button id="undo">UNDO</button><button id="end">END TURN</button></div>
<div id="tip"></div><div id="say"></div>
<script type="module">
${rules}
${page}
</script></body></html>
`);
console.log('index.html written');
