import { open } from './browse.mjs'
const [, , port, size, id] = process.argv
const { page, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(2500)
const rate = () => page.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 3000) ok((n / (performance.now() - t0) * 1000).toFixed(1)); else requestAnimationFrame(f) }; f() }))
const off = (css) => page.addStyleTag({ content: css })
const out = { all: await rate() }
await off('.clk-smoke{display:none}'); out.noSmoke = await rate(); await off('.clk-worn{display:none}'); out.noHoles = await rate(); await off('.clk-saw,.clk-blade{animation:none!important}'); out.noSaws = await rate()
console.log(size, id, JSON.stringify(out)); await close()
