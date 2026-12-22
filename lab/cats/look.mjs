import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8201'
for (const size of ['desk','phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 0, dir: '~/lab/cats/shots' })
  try {
  await page.goto(base+'/draft/cats'); await page.waitForTimeout(1500); await shot(size+'-door')
  const r = await page.request.post(base+'/api/table', { data: { game:'cats', deck:'Couch Empire', foe_deck:"Greg's Diary", level:'regular' } })
  const m = await r.json(); console.log(r.status(), m.id)
  await page.goto(base+'/play/'+m.id); await page.waitForTimeout(3500); await page.keyboard.press('Escape'); await page.waitForTimeout(500); await shot(size+'-0')
  for (let i=1;i<=9;i++) {
    const now = await (await page.request.get(base+'/api/table/'+m.id)).json()
    if (!now.moves.length) { await page.waitForTimeout(1500); continue }
    const mv = now.moves[(i*5)%now.moves.length]
    await page.request.post(base+'/api/table/'+m.id+'/move', { data: { move: mv.id, at: now.last } })
    await page.waitForTimeout(1600); if (i%4==0) { await page.reload(); await page.waitForTimeout(2500); await page.keyboard.press('Escape'); await page.waitForTimeout(500); await shot(size+'-'+i) }
  }
  console.log(size, await problems())
  } catch (e) { console.log(size, String(e).slice(0,400)) }
  await close()
}
