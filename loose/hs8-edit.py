p='~/tools/play.mjs'; s=open(p).read()
a="      if (to.length || !(await page.locator('.t-choice').count())) for (const [i, g0] of goals.entries())"
b="      if (await page.locator('.t-board [data-again]').count()) { await wait(220); await tap(from) } // a power whose use is drawn on it (Nine Fires): touched again, it does it\n      else if (to.length || !(await page.locator('.t-choice').count())) for (const [i, g0] of goals.entries())"
assert s.count(a)==1; open(p,'w').write(s.replace(a,b))
