import { open } from '~/tools/browse.mjs';
for (const size of (process.argv[2] ?? 'desk phone').split(' ')) {
  const { page, shot, problems, close } = await open({ size, delay: 40 });
  await page.goto('http://127.0.0.1:8312/draft/minecraft'); await page.waitForTimeout(1500); await shot('door-' + size);
  await page.locator('button:has-text("Play")').last().click(); await page.waitForTimeout(2500); await shot('intro1-' + size);
  const next = page.locator('button:has-text("Next"), button:has-text("Go on"), button:has-text("Then")').last();
  console.log(await page.locator('button').allTextContents());
  if (await next.count()) { await next.click(); await page.waitForTimeout(700); await shot('intro2-' + size); }
  console.log((await problems()).join('\n')); await close();
}
