import { open } from '~/tools/browse.mjs';
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 20 });
  for (const [k, n] of [['a', 'spoils'], ['c', 'build'], ['d', 'build2']]) {
    await page.goto(`http://127.0.0.1:${process.argv[2]}/draft/draft/run/${k.repeat(16)}`); await page.waitForTimeout(2500); await page.keyboard.press('Escape'); await page.waitForTimeout(900);
    await shot(`${size}-${n}`); console.log(size, n, await page.title(), (await page.locator('h1').allTextContents()).join('|'), JSON.stringify(await problems()).slice(0, 400));
  }
  await close();
}
