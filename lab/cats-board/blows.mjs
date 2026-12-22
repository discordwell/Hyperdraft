import { createRequire } from 'module'
import { execSync } from 'child_process'
import { writeFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright'), f = process.env.HOME + '/wt/cats/frontend'
writeFileSync(f + '/blows.tmp.tsx', `import { renderToStaticMarkup } from 'react-dom/server.browser'; import { Blow } from './src/table/games/cats/Blow'; import { COATS } from './src/table/games/cats/paint/coats'; (window as any).H = Object.keys(COATS).slice(0, 48).map((k) => '<div style="position:relative;display:inline-block;width:200px;height:190px;background:#8fae57;margin:2px;color:#fff">' + k + renderToStaticMarkup(<Blow of={k} u={0.62} style={{ left: 100, top: 105 }} />) + '</div>').join('')`)
execSync(`cd ${f} && npx esbuild blows.tmp.tsx --bundle --jsx=automatic --format=iife --define:process.env.NODE_ENV='"production"' --outfile=/tmp/blows.js 2>&1; rm blows.tmp.tsx`)
const css = (await import('fs')).readFileSync(f + '/src/table/games/cats/cats.css', 'utf8').replace(/animation:[^;}]*/g, '')
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1660, height: 1180 } })
await p.setContent(`<style>:root{--t-display:Georgia}${css}.cats-blow>b{transform:translateY(-140%) rotate(-5deg)}</style><div id=r></div>`); await p.addScriptTag({ path: '/tmp/blows.js' }); await p.evaluate(() => { document.getElementById('r').innerHTML = window.H })
await p.screenshot({ path: process.env.HOME + '/wt/cats/shots/blows.png' }); await b.close()
