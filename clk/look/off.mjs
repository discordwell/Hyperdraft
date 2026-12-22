import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size: 'phone', delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`${base}/play/${process.argv[2]}`); await page.waitForSelector('.t-play'); await wait(2500)
console.log(await page.evaluate(() => [...document.querySelectorAll('button, [role=button], a')].map((b) => [b, b.getBoundingClientRect()]).filter(([b, r]) => r.width && getComputedStyle(b).visibility !== 'hidden' && (r.right > innerWidth + 1 || r.left < -1)).map(([b, r]) => `${b.className} ${b.getAttribute('aria-label')} ${Math.round(r.left)}..${Math.round(r.right)} y${Math.round(r.top)}`).join('\n')))
await shot('off'); await close()
