import { open, wait } from './lib.mjs'
for (const size of ['desk', 'phone']) {
  const p = await open(size)
  for (const [seed, sel] of [[9000, '.pk-front[data-who=you] .pk-strike'], [9001, '.pk-front[data-who=you] .pk-strike:nth-child(2)']]) {
    const id = await p.start(seed), before = await p.page.locator('.t-undo').boundingBox()
    await p.press(sel); await wait(700)
    if (!p.touch) { const [x, y] = await p.mid('.pk-use'); await p.page.mouse.move(x, y, { steps: 25 }); await wait(400) }
    const use = p.page.locator('.pk-use'), after = await p.page.locator('.t-undo').boundingBox()
    console.log(size, seed, await use.innerText().catch(() => 'NO BUTTON'), JSON.stringify(await use.boundingBox()), await use.evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]), 'undo', JSON.stringify(before) === JSON.stringify(after))
    await p.shot(`use-${seed}`)
    if (seed === 9000) { await p.press('.pk-use'); await wait(1800); const s = await p.api(`/api/table/${id}?since=0`); console.log(s.steps.map((x) => `${x.by} ${x.label}`).slice(0, 4).join(' ; ')) }
  }
  console.log(p.wrong); await p.close()
}
