import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch(); const p = await b.newPage()
await p.route('http://a.test/**', async (r) => { if (r.request().url().endsWith('/slow')) await new Promise((ok) => setTimeout(ok, 3000)); await r.fulfill({ contentType: 'text/html', body: '<title>x</title><a href="/slow">go</a>' }) })
await p.goto('http://a.test/'); const seen = []; p.on('framenavigated', (f) => seen.push(f.url()))
await p.evaluate(() => { document.querySelector('a').click(); setTimeout(() => history.pushState({}, '', '/play/x'), 500) })
await p.waitForTimeout(5000); console.log('a page that moves itself while a link is being followed:', seen.join(' '), 'history', await p.evaluate(() => history.length)); await b.close()
