import { open, wait } from './lib.mjs'
const SIGN = '.pk-once > [role=button]', CARD = '.pk-hand [data-kind=Energy]'
for (const size of ['phone', 'desk']) {
  const p = await open(size)
  await p.start(9000); await p.press(SIGN); await wait(700); await p.shot('last-price')
  console.log(size, 'price', await p.page.locator('.pk-price').boundingBox(), 'sign', await p.page.locator(SIGN).boundingBox())
  for (const seed of [9000, 9001, 9002, 9004]) {
    const id = await p.start(seed)
    if (!(await p.page.locator(CARD).count())) { console.log(seed, 'no Energy in hand'); continue }
    await p.press(CARD); await wait(900)
    const lit = await p.page.locator('.pk-mon[data-can=spot]').count()
    await p.press(SIGN); await wait(900)
    const s = await p.api(`/api/table/${id}?since=0`)
    console.log(size, seed, 'lit with the Energy held', lit, 'price after', await p.page.locator('.pk-price').count(), 'steps', s.steps.map((x) => x.label).slice(-1)); await p.shot('last-held'); break
  }
  console.log(p.wrong); await p.close()
}
