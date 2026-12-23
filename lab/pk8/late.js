// turn 4: the newcomer's note is gone; the lesson's own words on a phone
const out = []; await size(390, 844); await start(B, 'pokemon', 'regular', 35, 'Miraidon', 'Gardevoir', false); await wait(1700);
await put(/Start with Miraidon/); await put(/^stop|Ready/); await wait(1200); await put(/zzz/); await again(); await shot('n2');
const note = () => page.evaluate(() => document.querySelector('.pk-prizes em')?.textContent ?? 'no note');
out.push('turn ' + (await page.textContent('.t-strip, header')).slice(0, 40) + ': ' + await note());
await put(/^energy/); await wait(300); await put(/^end/); await wait(3000); out.push(String(await put(/zzz/)).slice(0, 90)); await again(); await shot('n4'); out.push('later: ' + await note());
out.push(JSON.stringify(problems())); return out.join('\n')
