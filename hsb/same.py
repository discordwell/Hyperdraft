import sys, os, random
sys.path.insert(0, os.getcwd())
from pathlib import Path
from src.ai.hearthstone.judge import Judge, features
from src.ai.hearthstone import bot as B
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
for f in ('src/ai/hearthstone/judge.json', 'j1.json'):
    J = Judge.load(Path(f)); worst = 0; r = random.Random(1); cal = []
    for s in range(60):
        a, b = r.sample(decks.CLASSES, 2); g = new_game((decks.deck(a), decks.deck(b)), s); seen = []
        while not g.over and g.turn < 60:
            if g.phase == 'mulligan': g.do(Move('done')); continue
            g = B.quick_turn(g, J)
            if g.over: break
            v = J.value(g, g.active); w = J.w; x = w.get('one', 0) + sum(w.get(k, 0) * n for k, n in features(g, g.active).items())
            if abs(v - x) > worst: worst = abs(v - x); at = (s, g.turn, v, x)
            seen.append((g.active, J.chance(g, g.active))); g.end_turn()
        cal += [(c, g.winner == m) for m, c in seen]
    print(f, 'worst difference', worst, at if worst > 1e-6 else '')
    for lo in (0, .2, .4, .6, .8):
        x = [(c, w) for c, w in cal if lo <= c < lo + .2]
        print(f'  said {sum(c for c, _ in x)/max(1,len(x)):.2f} came {sum(w for _, w in x)/max(1,len(x)):.2f} of {len(x)}')
a, b = (Judge.load(Path(f)).w for f in ('src/ai/hearthstone/judge.json', 'j1.json'))
for k in [k for k in a if k.startswith(('me.stones', 'foe.stones', 'me.hand', 'me.life', 'late', 'me.minions', 'me.use', 'me.dim', 'foe.dim', 'me.deck', 'me.atk', 'me.hp', 'foe.atk', 'foe.hp','me.less','me.far','me.gained','me.near','me.ripe','me.left','foe.left'))]: print(k, a[k], b.get(k), end=' | ')
