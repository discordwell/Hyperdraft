// look.mjs <base> <name>: the front page as a newcomer sees it, desk and phone, whole and first screen.
import { open } from '~/tools/browse.mjs'
const [, , base, name, old] = process.argv, LIVE = 'https://hyperdraft.discordwell.com' // old: a browser that has opened a game before
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size, delay: 0 })
  if (base !== LIVE) await page.route('**/roguelike/**', async (r) => { const u = new URL(r.request().url()); const a = await fetch(LIVE + u.pathname + u.search); await r.fulfill({ status: a.status, contentType: a.headers.get('content-type') ?? '', body: Buffer.from(await a.arrayBuffer()) }) })
  if (old) await page.addInitScript(() => localStorage.setItem('hyperdraft:shelf:opened', JSON.stringify({ gone: 1 })))
  await page.goto(`${base}/`); await page.waitForTimeout(3500)
  await page.screenshot({ path: `${name}-${size}.png` })
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 200)) } scrollTo(0, 0) })
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${name}-${size}-whole.png`, fullPage: true })
  console.log(size, await page.evaluate(() => [document.documentElement.scrollHeight, document.title]))
  await close()
}
