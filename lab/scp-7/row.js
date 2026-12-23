const rows = () => page().evaluate(() => Object.fromEntries([['tokens', '.scp-tokens'], ['money', '.scp-purse'], ['moneyBtn', '.scp-purse button'], ['deck', '.scp-own-pile'], ['deckBtn', '.scp-own-pile button'], ['gone', '.scp-own-pile + .scp-own-pile'], ['undo', '.t-undo'], ['end', '.t-end'], ['word', '.t-again-word'], ['card1', '.scp-hand .t-hand-card']].map(([n, s]) => { const e = document.querySelector('.scp-near ' + s), r = e?.getBoundingClientRect(); return [n, r ? [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10).join(' ') : null] })))
const out = []
for (const [w, h, side] of [[390, 844, 't'], [360, 640, 't'], [844, 390, 't'], [390, 844, 'g'], [360, 640, 'g'], [844, 390, 'g']]) {
  await fresh(w, h); await start(B, 'scp', 'regular', 7, ...(side === 't' ? ['graves', 'nightshift'] : ['nightshift', 'graves'])); await wait(3500); await mine()
  const n = `row-${side}-${w}`; await shot(n + '-0'); const a = await rows(), s0 = await st()
  const at = (r) => { const [x0, y0, x1, y1] = r.split(' ').map(Number); return [(x0 + x1) / 2, (y0 + y1) / 2] }
  if (a.deckBtn) { await tap(...at(a.deckBtn)); await wait(500); await shot(n + '-1'); const b = await rows(); await tap(...at(a.moneyBtn ?? a.money)); await wait(700); await shot(n + '-2'); const c = await rows(), s1 = await st(); await tap(...at(a.moneyBtn ?? a.money)); await wait(900); const s2 = await st()
    out.push(n, JSON.stringify(a), JSON.stringify(b), JSON.stringify(c), `after deck, money: ${s1.last - s0.last} moves; after money again: ${s2.last - s0.last}`) } else out.push(n, JSON.stringify(a)) }
return out.join('\n')
