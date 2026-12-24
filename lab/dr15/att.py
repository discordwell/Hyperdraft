# att.py <match> <log index>: what the search thinks of each attack there, the blocks it expects, and how often each wins when Hard/quick plays on
import sys, json, os, random, itertools, time
sys.path.insert(0, os.environ.get('TREE', '~/wt/draft'))
from src.table.store import _setup
from src.table.match import Match
from src.engine import draft_core as D
from src.ai.draft import combat
from src.ai.draft.bot import Mind, LEVELS
from src.ai.draft import quick
from src.ai.draft.value import value
d = json.load(open(f'~/lab/dr15/kept/{sys.argv[1]}.json')); S = _setup(d); log = d['log']
m = Match.replay('x', S, log[:int(sys.argv[2])]); g = m.game.g; seat = g.ask.seat
print('ask', g.ask.kind, seat, g.life)
mind = Mind(g, seat, LEVELS['hard'], random.Random(1), time.process_time)
able = D.can_attack(g, seat); foe = 1 - seat
print({u.id: (u.p, u.t, round(u.worth, 2), u.hit) for u in combat.units(mind.root, able) + combat.ready_blockers(mind.root, foe)})
N = int(sys.argv[3]) if len(sys.argv) > 3 else 0
for n in range(len(able) + 1):
    for t in itertools.combinations(able, n):
        if D.check_attack(g, t) is not None: continue
        h = mind.after(mind.root, ('attack', t))
        out = mind.outcome(h)
        while h.ask and h.ask.kind == 'respond': D.apply(h, D.PASS)
        bl = mind.block(h) if h.ask and h.ask.kind == 'block' else None
        won = 0.0
        for k in range(N):
            w = D.clone(g); w.log = None; w.quiet = seat
            D.redeal(w, seat, random.Random(k))
            D.apply(w, ('attack', t))
            won += quick.play_out(w, seat, random.Random(k), 40)
        print([g.obj[i].card.name for i in t], round(out, 2), bl, round(won / N, 3) if N else '')
