import { open, wait } from './lib.mjs'
const SIGN = '.pk-once > [role=button]'
for (const size of ['desk', 'phone']) {
  const p = await open(size)
  for (const seed of [9000, 9001, 9002, 9004]) {
    const id = await p.start(seed)
    if (!p.touch) { const [x, y] = await p.mid(SIGN); await p.page.mouse.move(x, y); await wait(900); console.log(size, seed, JSON.stringify(await p.page.locator('.t-read').allInnerTexts())); if (seed === 9000) await p.shot('back-read') }
    await p.press(SIGN); await wait(700)
    console.log(size, seed, 'price', JSON.stringify(await p.page.locator('.pk-price').innerText().catch(() => null)), await p.page.locator('.pk-price .pk-bead').getAttribute('data-type').catch(() => null), 'lit', await p.page.locator('.pk-mon[data-can=spot]').evaluateAll((all) => all.map((e) => e.getAttribute('aria-label') ?? e.dataset.side)), await p.page.locator('.t-end').filter({ visible: true }).allInnerTexts())
    await p.shot(`back-${seed}`)
    if (seed === 9001) { // again: put back
      await p.press(SIGN); await wait(300); console.log('again', await p.page.locator('.pk-price').count()); await p.press(SIGN); await wait(400)
      const m = '.pk-bench[data-who=you] .pk-mon'; if (!p.touch) { const [x, y] = await p.mid(m); await p.page.mouse.move(x, y, { steps: 10 }); await wait(700) } else { await p.press(m); await wait(700) }
      await p.shot('back-over'); await p.press(m); await wait(1200)
      const s = await p.api(`/api/table/${id}?since=0`); console.log(s.steps.map((x) => x.label).slice(0, 2))
    }
  }
  await p.start(9003); await p.press(SIGN); await wait(500); console.log('cannot:', await p.page.locator('.t-note').allInnerTexts(), await p.page.locator(SIGN).getAttribute('data-say')); await p.shot('back-9003')
  if (p.touch) { await wait(3000); const [x, y] = await p.mid(SIGN); await p.fdown(x, y); await wait(700); console.log('held:', JSON.stringify(await p.page.locator('.t-read').allInnerTexts())); await p.shot('back-held'); await p.fup(); await wait(300); console.log('price after a held finger', await p.page.locator('.pk-price').count(), await p.page.locator('.t-note').allInnerTexts()) }
  console.log(p.wrong); await p.close()
}
