import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'phone', delay: 0 }), bad = new Map()
page.on('response', (r) => { if (r.status() >= 400) bad.set(r.url().slice(0, 140), r.status()) }); page.on('requestfailed', (r) => bad.set(r.url().slice(0, 140), r.failure()?.errorText))
await page.goto('http://127.0.0.1:8101/draft/minecraft'); await page.waitForTimeout(500)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: 5 }) })).json()).id })
await page.goto('http://127.0.0.1:8101/play/' + id); await page.waitForTimeout(6000)
console.log([...bad].slice(0, 12)); console.log(await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src.slice(0, 120)).slice(0, 8)))
await close()
