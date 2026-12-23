from pathlib import Path
h=Path.home(); s=(h/'tools/play.mjs').read_text()
a="let reel = null;"
assert s.count(a)==1
s=s.replace(a,"""await page.addInitScript(() => { window.__blows = []; document.addEventListener('t-blow', (e) => { const el = document.querySelector('[data-striking]'); const a = el?.getAnimations().find((x) => x.effect?.getKeyframes().length === 5); window.__blows.push(a ? { at: Math.round(Number(a.currentTime)), of: Math.round(Number(a.effect.getComputedTiming().duration)), heavy: e.detail.heavy, w: Math.round(el.getBoundingClientRect().width) } : null) }, true) })
"""+a)
s=s.replace("from './browse.mjs'","from '%s/tools/browse.mjs'"%h).replace("from './film.mjs'","from '%s/tools/film.mjs'"%h)
s+="\nconsole.log('BLOWS ' + JSON.stringify(await page.evaluate(() => window.__blows).catch(() => [])))\n"
(h/'lab/blow/play.mjs').write_text(s)
