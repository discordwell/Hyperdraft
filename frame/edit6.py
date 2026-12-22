exec(open('/tmp/frame/edit2.py').read().split("edit('kit/acting.ts'")[0])
edit('~/tools/play.mjs',[
("// in the frame's own \"Choose one\" panel, moves that could not be made at all, and how long a preview took.","// in the frame's own \"Choose one\" panel, moves that could not be made at all, whether pressing cards without moving them ever\n// played one (`pressed`, and `wrong` when it did), and how long a preview took."),
("let n = 0, s = null, kinds = new Set()\n","""// Presses each thing that has a move twice where it stands, and puts it back: that must never make a move.
let pressed = 0
const press = async (ids, last) => {
  for (const id of ids) {
    const p = await thing(id); if (!p) continue
    await tap(p); await wait(90); const q = (await spotOf(id)) ?? p; await tap(q); await wait(90); pressed += 2
    if ((await now()).last !== last) { tell(`a press alone played ${await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, id)}`); return true }
    await page.keyboard.press('Escape')
  }
  return false
}
let n = 0, s = null, kinds = new Set()
"""),
("  const name = `play-${game}","  if (fresh || n % 8 === 3) { const ids = [...new Set(s.moves.filter((o) => !/^(toss|mark|stop)$/.test(o.kind)).map((o) => o.source ?? (o.targets.length === 1 && !o.placement ? o.targets[0] : null)).filter(Boolean))].slice(0, 12); if (await press(ids, s.last)) continue; if (!touch) await page.mouse.move(4, 400); await wait(250) }\n  const name = `play-${game}"),
("      for (const [i, g0] of goals.entries()) { const g","      if (to.length || !(await page.locator('.t-choice').count())) for (const [i, g0] of goals.entries()) { const g"),
("moves: n, over: s.over, previews","moves: n, over: s.over, pressed, previews"),
])
