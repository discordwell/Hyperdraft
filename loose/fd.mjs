import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const S = 'http://127.0.0.1:8155', post = async (p, b) => (await fetch(S + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const b = await chromium.launch()
const see = async (name, url, intro) => { const p = await b.newPage({ viewport: { width: 1728, height: 934 } }); p.on('pageerror', (e) => console.log(name, 'error', String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && console.log(name, m.text().slice(0, 200)))
  await p.addInitScript((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, intro)
  await p.goto(url); await p.waitForTimeout(12000); await p.screenshot({ path: `/tmp/fd-${name}.png`, timeout: 30000 }).catch((e) => console.log(name, 'no shot'))
  console.log(name, p.url(), await p.evaluate(() => [document.querySelectorAll('.t-board').length, document.querySelectorAll('.t-board [data-thing]').length, document.querySelectorAll('[data-thing]').length, document.querySelectorAll('main').length, document.querySelectorAll('main img').length, document.querySelectorAll('img').length, document.querySelectorAll('canvas').length, document.body.innerText.slice(0, 150).replace(/\n/g, ' | ')].join(' ; '))) }
const m = await post('/api/table', { game: 'finance', level: 'regular', seed: 7 }), d = await post('/api/draft', { level: 'regular', seed: 7 })
await Promise.all([see('finance', `${S}/play/${m.id}`, 'finance'), see('draft', `${S}/draft/draft/run/${d.id}`, 'draft')])
await b.close()
