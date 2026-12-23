import { open } from '~/tools/browse.mjs'
const [, , base, out, ...games] = process.argv
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size })
  for (const g of games) {
    const t = Date.now()
    await page.goto(`${base}/draft/${g}/wiki`); await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {}); await page.waitForTimeout(500)
    await page.screenshot({ path: `${out}/${g}-${size}.png` })
    console.log(g, size, Date.now() - t, JSON.stringify(await page.evaluate(() => ({ url: location.pathname, high: document.documentElement.scrollHeight, wide: document.documentElement.scrollWidth, w: innerWidth, title: document.title, heads: [...document.querySelectorAll('h1,h2,[role=tab]')].slice(0, 14).map((e) => e.textContent.trim().slice(0, 30)) }))))
  }
  await close()
}
