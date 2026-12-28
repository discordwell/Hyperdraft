from pathlib import Path
R = Path("~/wt/h-scp/frontend/src/table")
def put(path, a, b):
    p = R / path; s = p.read_text(); assert s.count(a) == 1, (path, s.count(a), a); p.write_text(s.replace(a, b))
put("kit/acting.ts", '''  const things = hasThings({ spots });
''', '''  // A thing that would take the card for a use of its own (`game.moves` gives it once more) does not close the board to it (2026-12-28: with The Broken Auction
  // on the table every card of the hand had to be played by a button).
  const lent = (m: Move) => moves.some((o) => o !== m && o.id === m.id), things = hasThings({ spots: new Map([...spots].filter(([, by]) => !whole.length || !by.every(lent))) });
''')
put("play.tsx", '''    aims.current = !!hold?.source && (hasThings(asked) || hold.picked.length > 0);
''', '''    aims.current = !!hold?.source && ((hasThings(asked) && !asked.spots.has(TABLE)) || hold.picked.length > 0);
''')
