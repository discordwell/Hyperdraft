// takes what is offered through the page's own server until it is your turn 2, then reloads
const id = page.url().split('/').pop();
const want = [/^Start with/, /^Put .* on the Bench/, /^Ready/];
for (let i = 0; i < 14; i++) {
  const s = JSON.parse(await state()); if (s.turn !== 'you') { await wait(700); continue }
  const m = s.moves.map((x) => { const [kind, label, source, placement, targets] = x.split('|'); return { kind, label, source, placement, targets } });
  if (!m.some((x) => /^(Start|Put|Ready)/.test(x.label))) return JSON.stringify(s.moves);
  break }
return await state()
