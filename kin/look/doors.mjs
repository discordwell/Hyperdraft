import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 60 })
  await page.goto('http://127.0.0.1:8291/draft/kindling', { waitUntil: 'commit' }); await page.waitForSelector('.t-start'); await wait(1500); await shot(`d-${size}-door`)
  await page.locator('.t-seat').first().locator('.t-seat-deck').nth(0).click(); await page.locator('.t-seat').last().locator('.t-seat-deck').nth(3).click(); await wait(900); await shot(`d-${size}-door2`)
  await page.locator('.t-seat').first().locator('.t-seat-deck').nth(5).click(); await page.locator('.t-seat').last().locator('.t-seat-deck').nth(2).click(); await wait(900); await shot(`d-${size}-door3`)
  if (size === 'desk') { await page.setViewportSize({ width: 1280, height: 720 }); await wait(700); await shot('d-desk-door4') }
  console.log(size, await problems()); await close()
}
