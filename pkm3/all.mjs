import { match, W } from './lib.mjs'
for (const [size, lo, hi, clones] of [['desk', 4, 4, 0], ['desk', 7, 10, 0], ['desk', 6, 10, 24], ['phone', 6, 10, 24]]) {
  let s, m; for (let seed = 1; seed < 14 && !s; seed++) { m = await match({ size, deck: 'Charizard', foe: 'Festival', seed }); s = await m.until((s) => s.board.ask?.where === 'deck' && s.board.ask.options.length >= lo && s.board.ask.options.length <= hi, { energy: (x) => /Char/.test(x.label) ? 1 : 4 }); if (!s) await m.close() }
  if (!s) { console.log('none', size, lo); continue }
  await m.show()
  if (clones) { await m.page.evaluate((n) => { const g = document.querySelector('.pk-spread-group'), all = [...g.children]; for (let i = all.length; i < n; i++) g.append(all[i % all.length].cloneNode(true)); document.querySelector('.pk-spread').dataset.n = 'all' }, clones); await W(300) }
  await m.page.screenshot({ path: `/tmp/pkm3/shots/all-${size}-${lo}-${clones}.png` }); console.log(size, s.board.ask.words, s.board.ask.options.length, await m.page.evaluate(() => { const e = document.querySelector('.pk-spread-cards'); return [e.scrollHeight, e.clientHeight, e.closest('.pk-spread').dataset.n] })); await m.close() }
