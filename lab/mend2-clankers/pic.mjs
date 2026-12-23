import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0, dir: './shots' }); const seen = []
page.on('response', async (r) => { if (/\/api\/pic|\/api\/art/.test(r.url())) seen.push([Date.now() - t0, r.url().split('/').slice(-2).join('/'), r.status(), r.headers()['cache-control'], r.fromServiceWorker(), (await r.request().timing()).responseEnd]) }); const t0 = Date.now()
const { id } = await (await fetch('http://127.0.0.1:8591/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'clankers', level: 'hard', deck: 'bulwark', foe_deck: 'forge', seed: 9010 }) })).json()
await page.goto(`http://127.0.0.1:8591/play/${id}`); await page.waitForTimeout(6000); console.log(JSON.stringify(seen))
await close()
