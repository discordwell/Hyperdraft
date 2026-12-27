p='~/lab/cats9/point.mjs'; s=open(p).read()
a=s.index("if (process.env.TAKE) {"); b=s.index("await page.screenshot(")
s=s[:a]+'''const take = async () => { const b = await page.locator(process.env.TAKE).first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height * .5; if (size === 'phone') await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await wait(700) }
if (process.env.TAKE) await take()
'''+s[b:]
s=s.replace("if (size === 'phone' && !process.env.TAKE) {","if (size === 'phone') {").replace('''
  else { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: s.x, y: s.y }] }); await wait(620) }
''','\n')
s=s.replace("await wait(200) }","await wait(200); if (process.env.TAKE && !await page.locator('.cats-ticket, .cats-rivals').count()) await take() }")
open(p,'w').write(s)
