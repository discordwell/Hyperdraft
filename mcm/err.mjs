import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage()
p.on('console', (m) => /error|warn/.test(m.type()) && console.log(m.type(), m.text().slice(0, 400), m.location().url))
p.on('pageerror', (e) => console.log('pe', e.stack?.slice(0, 500)))
p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()))
p.on('requestfailed', (r) => console.log('failed', r.url(), r.failure()?.errorText))
await p.goto(`http://127.0.0.1:${process.argv[2]}/draft/minecraft`); await new Promise((r) => setTimeout(r, 6000)); await b.close()
