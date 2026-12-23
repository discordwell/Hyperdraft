import { open } from '~/tools/browse.mjs'
const [, , port] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 30, dir: './shots' })
  await page.goto(`${base}/draft/clankers`); await wait(1500)
  const { id } = await (await fetch(`${base}/api/table`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'clankers', level: 'hard', deck: 'forge', foe_deck: 'ethos', seed: 9001 }) })).json()
  await page.goto(`${base}/play/${id}`); await wait(3000); await shot(`words-intro1-${size}`)
  const next = page.locator('button', { hasText: /next|go on|start|play|got it/i }).first(); await next.click().catch((e) => console.log('no next', String(e).slice(0, 100))); await wait(1800); await shot(`words-intro2-${size}`)
  await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers']))); await page.goto(`${base}/play/${id}`); await wait(2500)
  const big = await page.evaluate(() => { const r = [...document.querySelectorAll('[data-thing]')].find((e) => /Big Swing/.test(e.getAttribute('aria-label') ?? e.textContent))?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2] })
  if (big && size === 'desk') { await page.mouse.move(...big); await wait(1500) } else if (big) { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: big[0], y: big[1] }] }); await wait(1300); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500) } else console.log('no Big Swing')
  await shot(`words-card-${size}`)
  await page.goto(`${base}/draft/clankers/wiki`); await wait(2500); console.log(page.url()); const q = page.getByText('What goes on when a card').first(); await q.scrollIntoViewIfNeeded().catch(() => {}); await q.click().catch(() => {}); await wait(500); await shot(`words-wiki-${size}`)
  console.log(size, await page.evaluate(() => (document.body.innerText.match(/What goes on when a card[^?]*\?\s*[^\n]*/) ?? ['?'])[0])); for (const x of await problems()) console.log('  !', x); await close()
}
