import pathlib
W = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
p = W / 'Stage.tsx'; s = p.read_text()
def sub(o, n):
    global s
    assert s.count(o) == 1, (s.count(o), o[:80]); s = s.replace(o, n)
sub("r = at.tag * (where === 'sill' ? 1.12 : 1), {", "r = at.tag * (where === 'sill' ? 1.12 : 1), sewn = tagged ? r * 1.5 : Math.max(13, 23 * u), {")
sub("<Patch of={card.breed} size={tagged ? r * 1.5 : Math.max(13, 23 * u)} idle={spot.idle} plain={!tagged} style={{ position: 'absolute', left: tx, top: ty,", "<Patch of={card.breed} size={sewn} idle={spot.idle} plain={!tagged} style={{ position: 'absolute', left: tx, top: tagged ? ty : Math.min(ty, at.hand.y - sewn / 2 - box.y - py) /* clear of the hand, whose cats are touched there */,")
p.write_text(s)
