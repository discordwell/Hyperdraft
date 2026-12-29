// node figures.mjs OUT.png [name...]  every figure whose painting ends before it does, woven, on one sheet
import { open } from '../table/lead/browse.mjs'
const [, , out, ...only] = process.argv
const { page, close } = await open({ size: 'desk', delay: 0 })
page.on('console', (m) => console.log(m.text().slice(0, 300)))
await page.goto(`http://127.0.0.1:${process.env.PORT ?? 8451}/draft/mtg`); await page.waitForTimeout(1500)
await page.evaluate(async (only) => {
  const { figure } = await import('/src/table/games/mtg/cloth/weave.ts'), { cutOf } = await import('/src/table/games/mtg/cut.ts')
  const names = only.length ? only : ['Doomsday Excruciator', 'Vivien Reid', 'Marang River Regent', 'Llanowar Elves', 'Sentinel of the Nameless City', 'Gran-Gran', 'Formidable Speaker']
  document.body.innerHTML = '<div id="all" style="position:fixed;inset:0;background:#a5333f;display:flex;flex-wrap:wrap;align-content:flex-start;overflow:hidden;z-index:9999"></div>'
  for (const name of names) {
    const cut = cutOf({ name }), r = await fetch(`/api/pic/mtg/art/${encodeURIComponent(name)}?w=640`)
    if (!r.ok) { console.log('no', name, r.status); continue }
    const p = await createImageBitmap(await r.blob())
    console.log(name, p.width, p.height)
    const made = figure(p, cut, 1.9, 7, '#dcc9ac'), c = document.createElement('canvas')
    Object.assign(c, { width: made.on.width, height: made.on.height }); c.getContext('2d').drawImage(made.on, 0, 0)
    document.querySelector('#all').append(c)
  }
}, only)
await page.screenshot({ path: out }); await close()
