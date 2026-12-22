import { open } from '~/tools/browse.mjs'
const { page, problems, close } = await open({ size: 'desk', delay: 0, dir: '/tmp' })
const run = async (u) => { await page.goto(u + '?m=1'); await page.waitForTimeout(6000); return page.evaluate(() => new Promise((ok) => { const a = []; let l = performance.now(); const f = () => { const n = performance.now(); a.push(n - l); l = n; a.length < 90 ? requestAnimationFrame(f) : ok(a.sort((x, y) => x - y)[45].toFixed(1)) }; requestAnimationFrame(f) })) }
for (let i = 0; i < 4; i++) console.log('old', await run('file:///tmp/old.html'), 'new', await run('file://$LEAD/looks/cats/opus/index.html'))
console.log(await problems()); await close()
