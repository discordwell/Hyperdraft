import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), [port, size] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
const fps = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2800)); return Math.round(n / 2.5) })
const anims = () => p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const k = (a.animationName ?? 'tr') + ' .' + (a.effect.target?.getAttribute('class') ?? '').slice(0, 24); m[k] = (m[k] ?? 0) + 1 } return JSON.stringify(m) + ' canvases ' + [...document.querySelectorAll('canvas')].map((c) => `${c.className} ${c.width}x${c.height}`).slice(0, 8).join(', ') })
await p.goto(`http://127.0.0.1:${port}/draft/draft`); await wait(3000); console.log(size, 'door', await fps(), await anims())
const t = Date.now(); await p.locator('button', { hasText: 'Open the packs' }).last().click({ timeout: 20000 }); await p.waitForSelector('.dr-go', { timeout: 20000 }); console.log('run after', Date.now() - t); await wait(1500); if (await p.locator('[role=dialog]').count()) { await p.keyboard.press('Escape'); await wait(500) }
console.log(size, 'sealed', await fps(), await anims()); await p.locator('button.dr-go').click({ timeout: 20000 }).catch((e) => console.log(String(e).slice(0, 200))); await wait(2500); console.log(size, 'pack', await fps(), await anims()); await p.screenshot({ path: `/tmp/doorlook/pack-${size}.png`, timeout: 20000 }).catch(() => console.log('no shot'))
await b.close()
