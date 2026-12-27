const out = []
for (const size of ['desk', 'phone']) { for (const [seed, a, b] of [[19020, 'ethos', 'mirth'], [19021, 'bulwark', 'mirth'], [19030, 'mirth', 'bulwark'], [15001, 'forge', 'ethos']]) { const p = await S.scene(size, seed, a, b); out.push(p.wrong.splice(0).join('|')) }
  const p = await S.page(size); await p.goto(B + '/draft/clankers/wiki'); await wait(2500); await p.evaluate(() => [...document.querySelectorAll('h2,h3,summary,button')].find((e) => /The signs/.test(e.textContent))?.scrollIntoView()); await wait(500); await S.shot(p, `wiki-${size}`); out.push(p.url()) }
return out.join('\n')
