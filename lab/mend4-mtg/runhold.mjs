export async function run({ page, g, wait, scene }) {
  const [name, x, y] = process.env.MOVE.split('@'), box = await page.locator('.t-hand-card', process.env.NTH ? {} : { hasText: name }).nth(+process.env.NTH || 0).boundingBox()
  const [a, b] = [box.x + box.width / 2, box.y + box.height * 0.3], phone = page.viewportSize().width < 500
  await page.mouse.move(a, b); await wait(300); await page.clock.runFor(400); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.clock.runFor(200); await page.mouse.move((a + (+x || 900)) / 2, (b + (+y || 560)) / 2, { steps: 10 }); await page.clock.runFor(200); await wait(400)
  await page.screenshot({ path: `./shots/hold-${scene}-1.png` }); await page.mouse.move(+x || (phone ? 200 : 900), +y || (phone ? 430 : 560), { steps: 10 }); await page.clock.runFor(300); await wait(500); await page.screenshot({ path: `./shots/hold-${scene}-2.png` })
}
