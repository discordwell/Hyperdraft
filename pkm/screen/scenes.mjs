import { build } from '~/Hyperdraft/frontend/node_modules/esbuild/lib/main.js'
import { writeFileSync } from 'node:fs'
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const src='~/wt/pokemon/frontend/src/table/games/pokemon'
writeFileSync('/tmp/pkm/screen/entry.tsx', `import { renderToStaticMarkup as r } from 'react-dom/server'; import { Scenery } from '${src}/scenes'; export const out = ['','Beach Court','Artazon','Festival Grounds'].map((n)=>r(<Scenery name={n}/>));`)
await build({ entryPoints:['/tmp/pkm/screen/entry.tsx'], bundle:true, platform:'node', format:'esm', outfile:'/tmp/pkm/screen/entry.mjs', jsx:'automatic', nodePaths:['~/Hyperdraft/frontend/node_modules'], banner:{js:"import {createRequire} from 'module';const require=createRequire(import.meta.url);"} })
const { out } = await import('/tmp/pkm/screen/entry.mjs?'+Date.now())
const b = await chromium.launch({ args:['--disable-gpu'] }); 
const p = await b.newPage({ viewport:{ width:1728, height:1788 } })
await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr}svg{width:864px;height:447px;display:block}</style>${out.join('')}`)
for (const [i,o] of out.entries()) { console.log(i,o.length); await p.setViewportSize({width:1728,height:894}); await p.setContent('<style>body{margin:0}svg{width:1728px;height:894px;display:block}</style>'+o); await p.screenshot({path:'/tmp/pkm/screen/scene'+i+'.png'}) }
await b.close()
