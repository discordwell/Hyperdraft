// see.mjs <port> <size> <id> [label start of a move to hold over its target]
import { open } from '~/tools/browse.mjs'
const [, , port, size, id, label] = process.argv, { page, shot, problems, close } = await open({ size, delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`http://127.0.0.1:${port}/draft/hearthstone`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])))
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); await wait(5000); await shot(`see-${size}`)
if (label) {
  const m = await page.evaluate(async ([i, l]) => (await (await fetch(`/api/table/${i}?since=-1`)).json()).moves.find((m) => !m.why_not && m.label.startsWith(l)), [id, label])
  const mid = (t) => page.evaluate((t) => { const r = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === t).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, t)
  await page.mouse.move(...await mid(m.source)); await page.mouse.down(); const to = m.targets.length ? await mid(m.targets[0]) : [800, 480]; await page.mouse.move(...to, { steps: 10 }); await wait(1200); await shot(`see-${size}-held`)
}
console.log(await problems()); await close()
