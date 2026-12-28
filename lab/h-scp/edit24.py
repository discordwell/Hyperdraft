import re
B='~/wt/h-scp/frontend/src/table/games/scp/'
s=open(B+'Board.tsx').read()
a=" shown={placesOf(board).map(({ card }, p) => !guards && (p ? card !== null && known(board.cards[card]) : board.foe.hand.length > 0))} />}"
assert s.count(a)==1; s=s.replace(a," />}"); open(B+'Board.tsx','w').write(s)
print({n: len(re.findall(r'\b'+n+r'\b', s)) for n in ('placesOf','known')})
s=open(B+'Fallen.tsx').read()
for x,y in [(" *  place stands open and black, but for the alarm that turns in the office. `guards`: seen by those who are left with it. `shown`: the places where something hidden has\n *  just turned over (`at_end`): it can still be made out there. */",
             " *  place stands open and dark, but for the alarm that turns in the office; what stood there can still be made out. `guards`: seen by those who are left with it. */"),
            ("guards, shown }: { s: Site; place: number | null; guards: boolean; shown: readonly boolean[] })","guards }: { s: Site; place: number | null; guards: boolean })"),
            (""" className="scp-black" data-shown={!i && shown[p] ? '' : undefined} style"""," className=\"scp-black\" style")]:
    assert s.count(x)==1,x[:50]; s=s.replace(x,y)
open(B+'Fallen.tsx','w').write(s)
