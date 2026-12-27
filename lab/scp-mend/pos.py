import sys, random
sys.path.insert(0, sys.argv[1])
from src.ai.scp.bot import think, LEVELS, Budget
from src.ai.scp import quick
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES
sys.path.insert(0, sys.argv[1]+'/tests/ai/scp')
from src.cards.scp.site import CREWS, FRONT, SITES
def build(lie):
    g = next(d for d in SITES if d.key == 'corridor'); t = next(d for d in CREWS if d.key == 'graves')
    s = C.deal((g.boss, list(g.cards)), (t.boss, list(t.cards)), 5, FRONT)
    def find(side, key):
        for zone in (s.hand[side], s.deck[side]):
            for c in zone:
                if s.cards[c].key == key: zone.remove(c); return c
        raise KeyError(key)
    # to the thieves' turn of round 8
    s.turn, s.seat, s.acts = 16, THIEVES, 3
    s.score = [4, 8]; s.money = [7, 10]
    crew = [find(THIEVES, k) for k in ('sato', 'cross')]
    s.table[THIEVES] += crew
    doors = [find(GUARDS, k) for k in ('choir', 'theater', 'team')]  # the first met first
    s.cells[2].doors = doors
    s.cells[2].card = find(GUARDS, 'hallway' if lie else 'saint'); s.cells[2].laid = 15; s.cells[2].heat = 1
    s.cells[1].doors = [find(GUARDS, k) for k in ('vault', 'vault', 'lastdoor')]
    s.shut |= {doors[1], doors[2]} if len(sys.argv) > 2 else set()
    while s.hand[GUARDS]: s.gone[GUARDS].append(s.hand[GUARDS].pop())
    while len(s.hand[THIEVES]) > 3: s.gone[THIEVES].append(s.hand[THIEVES].pop())
    for _ in range(8): s.gone[GUARDS].append(s.deck[GUARDS].pop())
    for _ in range(12): s.gone[THIEVES].append(s.deck[THIEVES].pop())
    s.seen |= set(s.gone[GUARDS])
    return s
for lie in (1, 0):
    s = build(lie)
    print([s.cards[c].key for c in s.table[THIEVES]], s.to_move(), [m for m in s.moves() if m[0] == 'run'])
    r = random.Random(1)
    for q in range(2):
        mv, w = think(s, THIEVES, random.Random(q), Budget(4000, (2, 2)))
        print(' main', mv, [(round(v, 2), m) for v, m in w[:5]], 'belief', round(quick.belief(s, 2, quick.THIEF, quick.pool(s)), 2), [round(x,2) for x in quick.pool(s)[:2]])
    s.do(('run', 2))
    while s.over is None and s.run is not None:
        seat, kind = s.to_move()
        if seat == GUARDS:
            s.do(('close',) if ('close',) in s.moves() else s.moves()[0]); continue
        out = []
        for q in range(4):
            mv, w = think(s, THIEVES, random.Random(q), Budget(4000, (2, 2))); out.append(mv)
        print('  at', s.cards[s.run.path[s.run.at]].key if s.run.at < len(s.run.path) else 'last', out, [(round(v, 2), m) for v, m in w], 'a lie burns', s.lie_burns(-1, s.cells[2].heat), 'belief', round(quick.belief(s, 2, quick.THIEF, quick.pool(s)), 2))
        s.do(('take',) if ('take',) in s.moves() else out[0])
    print('  over', s.over)
