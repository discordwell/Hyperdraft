const out = []; await start(B, 'pokemon', 'regular', 35, 'Miraidon', 'Gardevoir', true); await wait(1700);
await put(/Start with Miraidon/); await put(/^stop|Ready/); await wait(1200); await put(/zzz/); await again();
const [ax, ay] = await mid('.pk-front[data-who=you] .pk-strike'), [x, y] = await mid('.pk-front[data-who=you] .pk-power');
const open = () => page.evaluate(() => [...document.querySelectorAll('.pk-words')].filter((e) => getComputedStyle(e).visibility === 'visible').map((e) => e.textContent.slice(0, 30)).concat([...document.querySelectorAll('.t-note')].map((e) => 'NOTE ' + e.textContent)).join(' + '));
out.push('rest    ' + await boxes()); await tap(ax, ay); await wait(350); await shot('m1'); out.push('attack  ' + await boxes(), await open());
await tap(x, y); await wait(450); await shot('m2'); out.push('ability ' + await boxes(), await open());
await tap(290, 330); await wait(300); out.push('beside: ' + await open());
const theirs = await mid('.pk-front[data-who=foe] .pk-strike'); await tap(...theirs); await wait(300); await shot('m4'); out.push('theirs: ' + await open());
const s4 = (await page.evaluate(() => document.querySelector(".t-reminder")?.textContent)) ?? "no reminder"; out.push(s4); return out.join('\n')
