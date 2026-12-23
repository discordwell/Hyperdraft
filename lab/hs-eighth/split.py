"""split.py <2|3|4|5>: writes the worktree's files as they stand after that point, from the finished ones."""
import sys, pathlib
upto = int(sys.argv[1]); F = pathlib.Path('~/lab/hs-eighth/final/frontend/src/table'); W = pathlib.Path('~/wt/mend2-hearthstone/frontend/src/table')
def cut(s, a, b='', n=1):
    assert s.count(a) == n, (s.count(a), a[:80]); return s.replace(a, b)
def between(s, a, z):
    i = s.index(a); j = s.index(z, i); return s[:i] + s[j:]
t = {p: (F / p).read_text() for p in ['Match.test.tsx', 'games/hearthstone/Board.tsx', 'games/hearthstone/Units.tsx', 'games/hearthstone/hearthstone.css', 'games/hearthstone/index.tsx', 'kit/Over.tsx', 'kit/acting.ts', 'module.ts', 'play.tsx']}
css = 'games/hearthstone/hearthstone.css'
if upto < 5:
    t[css] = between(t[css], '/* Six stand so close', '.hs-minion::after { inset')
if upto < 4:
    t[css] = between(t[css], '.hs-power { transition: scale', '.hs-power[data-used] {')
    u = 'games/hearthstone/Units.tsx'
    t[u] = cut(t[u], "import { hasThings } from '../../kit/acting';\n")
    t[u] = cut(t[u], ', board, hold, by, sent, asked } = usePlay<Hearthstone>();\n  const hero', ', board } = usePlay<Hearthstone>();\n  const hero')
    t[u] = cut(t[u], "\n          data-again={hold?.source === side.power && by === 'tap' && !sent && !hasThings(asked) ? '' : undefined}>", '>')
    i = 'games/hearthstone/index.tsx'; t[i] = cut(t[i], '  again: (id, board) => id === board.you.power,\n')
    t['module.ts'] = between(t['module.ts'], "  /** A thing on the board whose one use is drawn on it", '  /** Of a thing that can do nothing now')
    t['Match.test.tsx'] = between(t['Match.test.tsx'], '  // The power of a hero took three touches', '  // It lay for four seconds over two creatures')
    p = t['play.tsx']
    p = between(p, "  const again = by === 'tap'", '  const ways = chosen')
    p = cut(p, "lying?.aimless && !again ? lying.ways : null", "lying?.aimless ? lying.ways : null")
    p = cut(p, "ways || again || !lying", "ways || !lying"); p = cut(p, "asked, ways, again, lone,", "asked, ways, lone,")
    p = between(p, '    const twice = s.lone ?? s.again;\n', '    if (s.ways || s.again) {'); p = cut(p, '    if (s.ways || s.again) {', '    if (s.ways) {')
    k = "    if (s.hold && taken.current?.high && at - markedAt.current <= TWICE_MS && onself(x, y)) {"
    p = cut(p, k, "    if (s.lone && id === s.hold?.source) { // raised to answer them: again does it, but not the second of two quick ones\n      if (at - markedAt.current > TWICE_MS) make(s.lone);\n      return;\n    }\n" + k)
    t['play.tsx'] = p
if upto < 3:
    b = 'games/hearthstone/Board.tsx'
    t[b] = cut(t[b], "{ hold, aim, by, points, pointer }", "{ hold, aim }")
    t[b] = cut(t[b], "\n      data-finger={points && by === 'drag' && pointer.current.touch ? '' : undefined}>", '>')
    t[css] = between(t[css], '/* While a finger aims, what a minion', '@keyframes hs-foreseen')
for p, s in t.items(): (W / p).write_text(s)
