// plus.mjs <port> <id>: where "+5" beside each house number stands on a phone and a desk
import { open } from '~/tools/browse.mjs'
const [, , port, id] = process.argv
for (const size of ['phone', 'desk']) {
  const { page, close } = await open({ size, delay: 0 })
  await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.cats-more', { state: 'attached', timeout: 30000 }); await page.waitForTimeout(6000)
  await page.evaluate(() => {
    const over = document.querySelector('.t-moving')
    for (const who of ['foe', 'you']) {
      const at = document.querySelector(`.cats-score[data-who=${who}] .cats-more`); at.style.visibility = 'visible'
      const r = at.getBoundingClientRect(), f = document.createElement('span'); f.className = 't-float'; f.dataset.of = `stat:${who}.points.more`; f.dataset.way = who === 'foe' ? 'bad' : 'good'; f.textContent = '+5'
      f.style.top = `${r.top + r.height / 2}px`; over.append(f); f.style.left = `${r.right + f.offsetWidth * 1.25 / 2 + 2}px`; f.style.animation = 'none'
    }
  })
  await page.screenshot({ path: `/tmp/plus-${size}.png` }); await close()
}
