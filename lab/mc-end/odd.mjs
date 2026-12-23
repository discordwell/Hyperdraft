import { open, SIZES } from '~/tools/browse.mjs'
const [, , game, port, id] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) for (const how of ['nobody', 'watched']) {
  const { page, problems, close } = await open({ size, delay: 0 })
  await page.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { /* */ } }, game)
  await page.route(`**/api/table/${id}?since=*`, async (route) => {
    const answer = await route.fetch(), p = await answer.json()
    await route.fulfill({ response: answer, json: { ...p, ...(how === 'watched' ? { watch: true } : {}), over: p.over && (how === 'nobody' ? { ...p.over, won: null } : p.over) } })
  })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-ending, .t-over', { timeout: 40000 }).catch(() => console.log('no end')); await wait(2500)
  await page.screenshot({ path: `${game}-${how}-${size}.png` })
  const out = await page.evaluate(([W, H]) => [document.querySelector('.t-ending h2')?.getAttribute('aria-label'), ...[...document.querySelectorAll('.t-ending button')].filter((b) => { const r = b.getBoundingClientRect(); return r.left < -1 || r.right > W + 1 || r.bottom > H + 1 }).map((b) => 'STICKS OUT ' + b.textContent)], [SIZES[size].width, SIZES[size].height])
  console.log(game, how, size, JSON.stringify(out), (await problems()).join(' | ')); await close()
}
