import { execSync } from 'node:child_process'
import fs from 'node:fs'
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
execSync('~/Hyperdraft/frontend/node_modules/.bin/esbuild /tmp/pkm3/gal/cost.ts --bundle --format=iife --outfile=/tmp/pkm3/gal/cost.js', { cwd: '~/wt/pokemon/frontend', stdio: 'ignore' })
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage()
await p.setContent('<body>'); await p.addScriptTag({ content: fs.readFileSync('/tmp/pkm3/gal/cost.js', 'utf8') })
console.log((await p.evaluate(() => window.cost())).map((x) => x.join(' ')).join('\n')); await b.close()
