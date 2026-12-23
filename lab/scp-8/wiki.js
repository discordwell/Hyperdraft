for (const [w, h] of [[1728, 934], [390, 844]]) { if (w > 1000) await mouse(w, h); else await fresh(w, h); await page().goto(`${B}/draft/scp/wiki`); await page().waitForSelector('.wiki-card'); await wait(2500)
  await page().evaluate(() => document.querySelector('.wiki-signs')?.scrollIntoView({ block: 'center' })); await wait(2500); await shot(`wiki-${w}`)
  console.log(w, JSON.stringify(await page().evaluate(() => ({ cards: document.querySelectorAll('.wiki-card').length, signs: document.querySelectorAll('.wiki-signs').length, without: [...document.querySelectorAll('.wiki-card')].filter((c) => !c.querySelector('.wiki-signs')).map((c) => c.querySelector('h4').textContent), wide: document.documentElement.scrollWidth > innerWidth })))) }
return problems().join('\n')
