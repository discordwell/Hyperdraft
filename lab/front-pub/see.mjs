import { open } from '~/tools/browse.mjs'
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size, delay: 0 })
  await page.goto('http://127.0.0.1:8991/'); await page.waitForTimeout(2500)
  await page.screenshot({ path: `~/lab/front-pub/see-${size}.png`, clip: { x: 0, y: 0, width: size === 'desk' ? 1000 : 390, height: 700 } })
  console.log(size, await page.evaluate(() => { const i = document.querySelector('[data-testid=shelf-mothlight] img'); return [i.currentSrc, i.naturalWidth, document.querySelector('[data-testid=shelf-mothlight] .shelf-new').textContent] }))
  await close()
}
