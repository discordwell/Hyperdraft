// hover.mjs size moves seed deck foe port : the page after N moves, a card of the hand, one of yours and one of theirs pointed at (held on a phone)
process.env.STAY = '1'
const { page, get, close, problems } = await import('/tmp/finb/t/see.mjs')
const phone = process.argv[3] === 'phone', wait = (ms) => page.waitForTimeout(ms), name = process.argv[2]
const s = await get(), b = s.steps?.at(-1)?.board ?? s.board
const spots = await page.evaluate(() => { const r = (e) => { const b = e?.getBoundingClientRect(); return b && { x: b.left + b.width / 2, y: b.top + b.height * .4 } }; const h = document.querySelectorAll('.t-hand [data-thing]'), you = document.querySelectorAll('.fi-trader[data-who=you]'), foe = document.querySelectorAll('.fi-trader[data-who=foe]'); return { hand: r(h[1] ?? h[0]), you: r(you[you.length - 1]), foe: r(foe[foe.length - 1]), kept: r(document.querySelector('.fi-kept')) } })
for (const [k, p] of Object.entries(spots)) { if (!p) continue
  if (phone) { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await wait(900); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300) }
  else { await page.mouse.move(p.x - 30, p.y + 10); await wait(60); await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(1100) }
  await page.screenshot({ path: `shots/${name}-${k}.png` })
  if (phone) { await page.keyboard.press('Escape'); await page.touchscreen.tap(195, 20); await wait(300) } else { await page.mouse.move(3, 400); await wait(400) } }
console.log(Object.keys(spots).filter((k) => spots[k]).join(), await problems()); await close()
