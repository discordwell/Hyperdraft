// What a game's first lesson really does: node lesson-try.mjs <game> <port>
import { open } from './browse.mjs'
const [, , game, port] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'desk' })
page.on('response', async (r) => { if (/\/api\/table/.test(r.url()) && !/games|art|opening/.test(r.url())) { const j = await r.json().catch(() => null); console.log(r.request().method(), r.url().replace(base, ''), r.status(), r.request().postData()?.slice(0, 160) ?? '', j ? JSON.stringify({ turn: j.turn, last: j.last, moves: j.moves?.map((m) => m.kind + (m.why_not ? '!' : '')).slice(0, 8), steps: j.steps?.map((s) => [s.kind, s.by, s.board?.phase]), detail: j.detail }).slice(0, 700) : '') } })
page.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300)))
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-learn', { timeout: 30000 }); await wait(1500)
await page.locator('.t-learn').first().click(); await wait(6000)
const look = () => page.evaluate(() => ({ url: location.pathname, slip: document.querySelector('.t-lesson p')?.textContent, end: document.querySelector('.t-end')?.textContent, off: document.querySelector('.t-end')?.getAttribute('aria-disabled'), banner: document.querySelector('.t-banner, .t-asked')?.textContent }))
console.log(JSON.stringify(await look())); await page.screenshot({ path: 'lesson-1.png' })
const b = await page.locator('.t-end').first().boundingBox(); console.log(JSON.stringify(b)); if (b) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await wait(4000) }
console.log(JSON.stringify(await look())); await page.screenshot({ path: 'lesson-2.png' }); await close()
