import { open } from '/tmp/record/hearing.mjs'
const [, , port, game = 'minecraft'] = process.argv, base = `http://127.0.0.1:${port}`
for (const on of [false, true]) {
  const { page, problems, close, heard } = await open({ size: 'desk', delay: 20 }), t0 = Date.now(), t = () => ((Date.now() - t0) / 1000).toFixed(1)
  await page.addInitScript(([g, s]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); localStorage.setItem('hyperdraft:table:sound', JSON.stringify(s)) }, [game, on])
  const id = (await (await page.request.post(`${base}/api/table`, { data: { game, level: 'regular', seed: 9 } })).json()).id
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); console.log('sound', on, 'shown', t())
  for (let i = 0; i < 4; i++) {
    const end = page.locator('.t-controls .t-end:not([disabled])').first()
    await end.waitFor({ timeout: 60000 }); await page.waitForFunction(() => !document.querySelector('.t-play').hasAttribute('data-watching'), null, { timeout: 60000 }); await end.click({ timeout: 60000 }); await page.waitForTimeout(800); console.log('  ended', i, t(), heard.map((h) => h[0] + (h[1] === 'foe' ? "'" : '')).join(' '))
  }
  const fps = await page.evaluate(() => new Promise((ok) => { let n = 0; const s = performance.now(), f = () => { n++; performance.now() - s > 3000 ? ok((n / 3).toFixed(1)) : requestAnimationFrame(f) }; f() }))
  console.log('  pictures a second', fps, (await problems()).join('; ')); await close()
}
