import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/t' })
for (const u of ['/draft','/draft/hearthstone']) { const got = []; const h = (r) => { if (/pic|png|webp|jpg|assets/.test(r.url())) got.push(r) }; page.on('response', h)
  for (const time of [1, 2]) { got.length = 0; const t = Date.now(); await page.goto('http://127.0.0.1:8139' + u); await page.waitForLoadState('networkidle'); const ms = Date.now() - t
    const rows = await Promise.all(got.map(async (r) => [r.url().replace(/^.*8139/, ''), r.status(), Number(r.headers()['content-length'] ?? 0), r.fromServiceWorker(), r.headers()['cache-control']])); console.log(u, time, ms, 'ms', rows.length, 'files', Math.round(rows.reduce((a, r) => a + r[2], 0) / 1024), 'KB'); if (time === 1) for (const r of rows) console.log('  ', ...r) }
  page.off('response', h) }
await close()
