import { createRequire } from 'module'; import { readFileSync, existsSync } from 'node:fs'
const { chromium } = createRequire('~/tools/')('playwright'), OLD = '~/lab/small20/dist-old'
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const tag of ['old', 'new']) { const c = await b.newContext({ viewport: { width: 1728, height: 934 }, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', (e) => console.log('PAGE', String(e).slice(0, 200)))
if (tag === 'old') await p.route((u) => !u.pathname.startsWith('/api') && !u.pathname.startsWith('/socket'), (r) => { const f = OLD + new URL(r.request().url()).pathname; if (r.request().resourceType() === 'document') return r.fulfill({ body: readFileSync(OLD + '/index.html'), contentType: 'text/html' }); return existsSync(f) ? r.fulfill({ path: f }) : r.continue() })
await p.goto('http://127.0.0.1:8431/draft/hearthstone/wiki'); await p.waitForTimeout(5000); console.log(tag, await p.evaluate(() => { const d = document.querySelector('.hs-door'), r = d?.getBoundingClientRect(); return [r && [r.width, r.height], d?.outerHTML.slice(0, 500)] })); await p.screenshot({ path: `/tmp/wiki-${tag}.png`, clip: { x: 0, y: 0, width: 124, height: 260 } }); await c.close() }
await b.close()
