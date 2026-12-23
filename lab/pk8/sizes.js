const out = []; await size(390, 844); await start(B, 'pokemon', 'regular', 35, 'Miraidon', 'Gardevoir', true); await wait(1700);
await put(/Start with Miraidon/); await put(/^stop|Ready/); await wait(1200); await put(/zzz/);
const over = () => page.evaluate(() => { const W = innerWidth, H = innerHeight; return [...document.querySelectorAll('.pk-words, .t-controls .t-button, .pk-spread .t-button, .pk-spread, .t-note, .pk-once > span')].filter((e) => getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().width).filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > W || r.bottom > H || e.scrollWidth > e.clientWidth + 1 || (e.matches('.t-button') && e.scrollHeight > e.clientHeight + 2) }).map((e) => `${e.className} ${e.textContent.slice(0, 24)}`).join(' | ') || 'all inside' });
for (const [n, w, h] of [['s', 360, 640], ['l', 844, 390]]) {
  await size(w, h); await again(); out.push(`${w}x${h} rest ${await boxes()}`);
  const [ax, ay] = await mid('.pk-front[data-who=you] .pk-strike'), [x, y] = await mid('.pk-front[data-who=you] .pk-power');
  await tap(ax, ay); await wait(350); await shot(n + '1'); out.push(`attack ${await boxes()} ${await over()}`);
  await tap(x, y); await wait(450); await shot(n + '2'); out.push(`ability ${await boxes()} ${await over()}`);
  await tap(...await mid('.pk-end .pk-use')); await wait(1600); 
  const c = await mid('.pk-spread-card[data-can=spot]'); await tap(...c); await wait(400); await shot(n + '3'); out.push(`pile ${await over()}`);
  await put(/^undo/); if (n === 's') { await page.evaluate(async (id) => fetch(`/api/table/${id}/undo`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }), pid()); await again(); out.push('undone: ' + (await S()).moves.length) }
}
return out.join('\n')
