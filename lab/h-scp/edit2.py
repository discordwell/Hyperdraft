from pathlib import Path
G = Path('~/wt/h-scp/frontend/src/table/games/scp')
def put(name, old, new):
    t = (G / name).read_text(); assert t.count(old) == 1, (name, t.count(old)); (G / name).write_text(t.replace(old, new))
put('Near.tsx', "data-say={SAYS.money('Your', board.you.money)}", "data-say={SAYS.money('Your', board.you.money, move && Number(/\\d+/.exec(move.label)?.[0]))}")
put('Near.tsx', """className="scp-tokens" data-own-touch="" """, """className="scp-tokens" data-asks="" /* what is told of the money lay over what it costs */ data-own-touch="" """)
put('House.tsx', """'scp-cut scp-heat'} data-say""", """'scp-cut scp-heat'} data-asks="" /* what is told of the cell lay over it (2026-12-27) */ data-say""")
