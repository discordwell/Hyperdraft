import pathlib
W = pathlib.Path('~/wt/mend2-cats')
G = 'frontend/src/table/games/cats/'
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit(G + 'layout.ts',
 ('''  score: { x: number; y: number; h: number };
  rule: Area;
''', '''  score: { x: number; y: number; h: number };
  /** The bow, when the next cat is better (its middle): no ticket at the number lies over it. */
  next: Dot;
  rule: Area;
'''),
 ('      score: { x: X(1508), y: 176 + more * 0.3, h: 104 },\n', '      score: { x: X(1508), y: 176 + more * 0.3, h: 104 },\n      next: [X(1435), 124 + more * 0.3],\n'),
 ('      score: { x: X(664), y: 78, h: 56 },\n', '      score: { x: X(664), y: 78, h: 56 },\n      next: [X(664), 123],\n'),
 ('      score: { x: 109, y: 372 + top + room * 0.3, h: 42 },\n', '      score: { x: 109, y: 372 + top + room * 0.3, h: 42 },\n      next: [80, 351 + top + room * 0.3],\n'),
 ('      score: { x: 208, y: 38, h: 33 },\n', '      score: { x: 208, y: 38, h: 33 },\n      next: [126, 38],\n'),
 ("u: Math.min(0.62, (90 + room * 0.3) / 114) }, // on a short phone smaller: its ears stay clear of the signs under their cat (`marks`)", "u: headU }, // on a short phone smaller: its ears stay clear of the signs under their cat (`marks`)"),
 ("  const sill = 262 + top,", "  const headU = Math.min(0.62, (90 + room * 0.3) / 114);\n  const sill = 262 + top,"),
 ("signs: { couch: { x: 91, y: 127 }, sunbeam: { x: 251, y: 72 }", "signs: { couch: { x: 91 + Math.min(32, -top * 0.7), y: 127 }, sunbeam: { x: 251, y: 72 }"),
 ("covered: { x: 4, y: sill + 12, w: 188, h: 48 } },", "covered: { x: 4, y: sill + 12, w: 188, h: Math.min(48, 122 + room * 0.3 - 114 * headU) } }, // over the ears of your head of the house"),
)
edit(G + 'Board.tsx',
 ("style={{ left: house.score.x - (mine ? house.score.h * 0.7 : 0), top: house.score.y + house.score.h * (mine ? -0.5 : 0.5), translate: `-50% ${mine ? '-50%' : '2%'}`, zIndex:", "style={{ left: house.next[0], top: house.next[1], zIndex:"),
 ("      {/* At the corner of your plate: under it hangs the rule. */}\n", ""))
edit(G + 'cats.css',
 (".cats-next { position: absolute; animation:", ".cats-next { position: absolute; translate: -50% -50%; animation:"),
 (".cats-rivals > b, .cats-beaten {", ".cats-rivals[data-flat] { flex-direction: row; align-items: center; }\n.cats-rivals > b, .cats-beaten {"))
edit(G + 'Signs.tsx',
 ("""  const line = Math.max(24, Math.min(34, box.h * 0.27)), room = box.h - line - 4;
""", """  const line = Math.max(24, Math.min(34, box.h * 0.27)), counts = held || !blanket, flat = counts && box.h < line * 1.9; // too low for the number over the faces: beside them
  const room = flat ? box.h : box.h - line - 4, wide = flat ? box.w - line * (1.5 + told.length * 0.45) : box.w;
"""),
 ("Math.min(room / n, box.w / Math.ceil(rivals.length / n), 52)", "Math.min(room / n, wide / Math.ceil(rivals.length / n), 52)"),
 ("""<span className="cats-rivals" style=""", """<span className="cats-rivals" data-flat={flat ? '' : undefined} style="""),
 ("      {(held || !blanket) && ( //", "      {counts && ( //"))
edit('src/table/games/cats.py',
 ('f"{your} next cat is {h.next[side]} better, in the next trick alone."', 'f"It is {h.next[side]} better, in the next trick alone."'),
 ('''    """What the signs between the two cats say, in words, for who points at them. The text says all of it: it may stand without its name."""''', '''    """What the signs between the two cats say, in words, for who points at them."""'''),
 ('("You lead", "You lead: take a cat to one of your places. They answer it,', '("You lead", "Take a cat to one of your places. They answer it,'),
 ('("They lead", "They lead: they take a cat to a place, and you answer it.")', '("They lead", "They take a cat to a place, and you answer it.")'),
 ('"Any place", "Both cats lie down at any place the winner says."', '"Any place", "The winner says where both cats lie down."'),
 ('f"The {number} number wins, and the winner takes both cats home to {place}. On a tie the cat that led wins."', 'f"The winner takes both cats home to {place}. On a tie the cat that led wins."'))
