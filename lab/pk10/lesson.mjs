// the sentences of the lesson where they stand, at both sizes: the longest one, and what is said over a question
import { open, wait } from './lib.mjs'
import { readFileSync } from 'node:fs'
const L = JSON.parse(readFileSync('~/wt/pokemon/frontend/src/table/games/pokemon/lesson.json')), all = [L.later, ...[...L.steps, ...L.steps.flatMap((s) => s.else ?? []), ...L.else].map((s) => s.say)]
for (const size of ['desk', 'phone']) {
  const p = await open(size, { lesson: true })
  await p.page.goto('http://127.0.0.1:8772/draft/pokemon'); await wait(2500)
  await p.shot('lesson-door')
  const btn = p.page.locator('button, a').filter({ hasText: /lesson|learn|first match|Start|Play/i }); console.log(size, (await btn.allInnerTexts()).join(' | '))
  await btn.first().click(); await wait(3500)
  for (let i = 0; i < 4; i++) { const n = p.page.locator('.t-intro button, [role=dialog] button').filter({ hasText: /next|play|start|begin|ready/i }); if (await n.count()) { console.log((await n.allInnerTexts()).join('/')); await n.last().click(); await wait(900) } }
  await wait(2500); await p.shot('lesson-1')
  const say = p.page.locator('.t-lesson p')
  for (const s of new Set(all)) { const r = await say.evaluate((e, s) => { const was = e.textContent; e.textContent = s; const lh = parseFloat(getComputedStyle(e).lineHeight) || 1, cs = getComputedStyle(e); const h = e.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); const g = document.createRange(); g.selectNodeContents(e); const n = new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size; e.textContent = was; return [n, Math.round(e.scrollWidth - e.clientWidth)] }, s); if (r[0] > (size === 'desk' ? 1 : 2) || r[1] > 0) console.log(size, r, s) }
  console.log(p.wrong); await p.close()
}
