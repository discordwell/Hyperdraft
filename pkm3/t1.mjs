import { match, W, base } from '/tmp/pkm3/lib.mjs'
// 1. the ability on the phone
{ const m = await match({ size: 'phone', deck: 'Miraidon', foe: 'Festival', seed: 11 })
  const s = await m.until((s) => s.moves.some((x) => x.kind === 'ability' && x.source.endsWith(':ability')), { play: 0.5, energy: 9.5, attack: 9.6 })
  console.log('tandem', !!s, s?.board.turn); if (s) { await m.show(); const a = s.board.you.active, was = (await m.now()).last
    await m.shot('ab0'); await m.tap(await m.thing(a, .5, .2)); await W(600); await m.shot('ab1')
    const b = '.t-choice-one[data-move^="ability"]'; await m.tap(await m.mid(b)); await W(700); await m.shot('ab2'); await m.tap(await m.mid(b)); await W(900); console.log('used', (await m.now()).last > was); await m.shot('ab3') }
  console.log(await m.problems())
  // 2. the door with a match to continue
  await m.page.goto(base + '/draft/pokemon'); await m.page.waitForSelector('.t-start'); await W(1500); await m.shot('door-phone')
  console.log(await m.page.evaluate(() => { const f = document.querySelector('.t-door-foot').getBoundingClientRect(), d = [...document.querySelectorAll('.t-seat-decks')].map((e) => e.getBoundingClientRect()).map((r) => [r.top, r.bottom]); const t = document.querySelector('.t-table'); return JSON.stringify({ foot: [f.top, f.bottom], decks: d, scroll: [t.scrollHeight, t.clientHeight] }) }))
  await m.page.evaluate(() => { const t = document.querySelector('.t-table'); t.scrollTop = 9999 }); await W(300); await m.shot('door-phone-end'); await m.close() }
// 3. first turn, own energy preview, desk
{ const m = await match({ size: 'desk', deck: 'Charizard', foe: 'Festival', seed: 7 })
  let s = await m.until((s) => s.board.ask?.where === 'words' || s.board.phase === 'setup'); await m.show(); await m.shot('open1'); console.log(s.board.ask?.words, s.moves.map((x) => x.label))
  s = await m.until((s) => s.board.ask?.where === 'hand'); await W(1200); await m.shot('open2'); console.log(s?.board.ask?.words)
  const f = s.moves.find((x) => x.placement === 'active'), c = await m.thing(f.source)
  await m.drag(c, await m.mid('.pk-bench[data-who=you]', .5, .8), { hold: 300 }); await W(500); console.log('bench drop left it', (await m.now()).last === s.last)
  s = await m.until((s) => s.board.turn > 0 && s.moves.some((x) => x.kind === 'energy' && x.targets[0] === s.board.you.active)); console.log('turn', s.board.turn, s.board.goes_first); await m.show(); await m.shot('t1')
  const e = s.moves.find((x) => x.kind === 'energy' && x.targets[0] === s.board.you.active); await m.drag(await m.thing(e.source), await m.thing(s.board.you.active), { hold: 900, on: () => m.shot('t1-energy') }); await W(900); await m.shot('t1-after')
  console.log(JSON.stringify((await m.now()).board.cards[s.board.you.active].attacks)); console.log(await m.problems()); await m.close() }
