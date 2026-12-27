"""late.py: from every turn of the bot in the kept matches, what Hard does with a clock that is always late, against Regular and against Hard with its time; worth after its turn."""
import sys, json, os, random, itertools, importlib
TREE = os.environ.get('TREE', '~/wt/clankers'); sys.path.insert(0, TREE)
from src.table.store import _setup
from src.table.match import Match
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
def play(s, bot):
    me = C.to_move(s)[0]; out = []
    while (w := C.to_move(s)) and s.phase != 'over' and s.active == me:
        if w[0] != me: C.do(s, B.Bot(C.SEATS[1 - me], B.QUICKEST, random.Random(1), sees=True).move(s)); continue
        mv = bot.move(s); out.append(C.label(s, mv)); C.do(s, mv)
    return s, out, me
for name in ('ebe0904b00b4450b', '54c94523e57c4f17'):
    d = json.load(open(f'~/lab/clankers15/{name}.json')); S = _setup(d); log = d['log']; last = None
    for k in range(len(log)):
        m = Match.replay('x', S, log[:k]); s = m.game.state; w = C.to_move(s)
        if not w or w[0] == S.you or w[1] != 'main' or s.turn == last: continue
        last = s.turn; row = []
        for how in ('late', 'regular'):
            for seed in (0, 1):
                t = C.clone(s); b = B.Bot(C.SEATS[w[0]], B.HARD if how == 'late' else B.REGULAR, random.Random(seed)); c = itertools.count(0, 1e6 if how == 'late' else 0); b.clock = lambda: next(c)
                t, out, me = play(t, b); row.append((how, round(B.JUDGE.worth(t, me), 1), t.seats[me].compute, ' | '.join(out)))
        print(name[:4], k, 'turn', s.turn, [(x[0], x[1]) for x in row]); print('     late:', row[0][3][:300]); print('  regular:', row[2][3][:300])
