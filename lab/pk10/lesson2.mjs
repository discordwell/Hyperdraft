// follows the lesson's match by the server up to a moment, then looks: Iron Hands in front with its attack lit; Arven's question
import { open, wait } from './lib.mjs'
for (const size of ['desk', 'phone']) {
  const p = await open(size, { lesson: true })
  await p.page.goto('http://127.0.0.1:8772/draft/pokemon'); await wait(2000)
  await p.page.locator('button, a').filter({ hasText: /^First lesson/ }).first().click(); await wait(4000)
  const id = p.page.url().split('/').pop()
  const state = () => p.api(`/api/table/${id}?since=999999`)
  const send = async (find) => { for (let i = 0; i < 100; i++) { const s = await state(); if (s.over) return 'over'; if (s.turn === 'you') { const m = s.moves.find((m) => !m.why_not && find(m)); if (!m) return 'none: ' + s.moves.map((m) => m.label).join(' ; '); await p.api(`/api/table/${id}/move`, { move: m.id, at: s.last }); return m.label } await wait(150) } return 'never' }
  const said = async (n) => { await p.page.goto(p.page.url()); await p.page.waitForSelector('.t-play'); await wait(3500); console.log(size, n, '|', await p.page.locator('.t-lesson p').innerText().catch(() => 'no lesson'), '|', await p.page.locator('.t-end').filter({ visible: true }).allInnerTexts()); await p.shot('said-' + n) }
  for (const f of [(m) => /Start with Miraidon/.test(m.label), (m) => m.kind === 'stop' || /Bench/.test(m.label), (m) => m.kind === 'stop']) console.log(await send(f))
  console.log(await send((m) => m.kind === 'energy' && /Active/.test(m.label)))
  console.log(await send((m) => m.kind === 'ability')); await said('tandem')
  console.log(await send((m) => m.kind === 'pick' || m.kind === 'part')); console.log(await send((m) => m.kind === 'pick' || m.kind === 'part'))
  console.log(await send((m) => /Arven/.test(m.label))); await said('arven')
  console.log(await send((m) => /Generator/.test(m.label))); console.log(await send((m) => m.kind === 'pick' || m.kind === 'stop'))
  for (let i = 0; i < 6; i++) { const s = await state(); const g = s.moves.find((m) => /Play Electric Generator/.test(m.label) && !m.why_not); if (g) { console.log(await send((m) => m.id === g.id)); if (i === 0) await said('generator') } else if (s.moves.some((m) => /^(pick|part)$/.test(m.kind))) console.log(await send((m) => /Iron Hands/.test(m.label) && /^(pick|part)$/.test(m.kind) || m.kind === 'stop')); else break }
  console.log(await send((m) => m.kind === 'retreat' && /Iron Hands/.test(m.label)) ); await said('front')
  console.log(p.wrong); await p.close()
}
