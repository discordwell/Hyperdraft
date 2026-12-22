"""sib.py OUTDIR TAG SECS PROCS JUDGE AHEAD DEALS MATCHES...   turns of recorded matches: many ways to play each, and what each comes to when it is played on in the same deals.
Rows: the position at the turn's end (feat.py's form), the mean it came to, and which turn it belongs to (.of)."""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd())
from array import array
from multiprocessing import Pool
from pathlib import Path
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, features, names
from src.ai.hearthstone.port import redeal
Move = C.Move; index = {n: i for i, n in enumerate(names())}
out, tag, secs, procs, jf, ahead, deals, *files = sys.argv[1:]; ahead, deals = int(ahead), int(deals)
def ways(g, me, J, rng):
    w = g.clone(); redeal(w, me, rng); s = w.sides[me]; known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
    done = [l for l in B.plans(w, me, J, 14, 900, known) if not l.game.over and not l.game.blind and l.game.active == me and l.game.ask is None]
    if len(done) < 4: return []
    best = B._apart(done, 9); rest = [l for l in done[:len(done) // 2] if l not in best]; return best + rng.sample(rest, min(4, len(rest))) + rng.sample(done, min(3, len(done)))
def part(n):
    rng = random.Random(f'{tag}{n}'); J = Judge.load(Path(jf)); end = time.time() + float(secs); at, much, rows, won, of = array('i'), array('f'), array('i', [0]), array('f'), array('i'); k = 0
    ms = [l for f in files for l in open(f)]; rng.shuffle(ms)
    for l in ms:
        m = json.loads(l); g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); last = None; pick = set(rng.sample(range(1, max(5, m['turn'] + 1)), min(4, m['turn'])))
        for mv in m['moves']:
            if time.time() > end: break
            if g.phase == 'main' and g.turn != last:
                last = g.turn
                if g.turn in pick:
                    me = g.active; k += 1; met = set()
                    for l2 in ways(g, me, J, rng):
                        if l2.moves in met: continue
                        met.add(l2.moves); v = sum(B.tried(g, me, l2.moves + (B.END,), J, ahead, 1000 * k + d) for d in range(deals)) / deals
                        for name, x in features(l2.game, me).items(): at.append(index[name]); much.append(x)
                        rows.append(len(at)); won.append(v); of.append(k)
            g.blind = False; g.do(Move(*mv))
        if time.time() > end: break
    for name, x in (('at', at), ('much', much), ('rows', rows), ('won', won), ('of', of)):
        with open(f'{out}/{tag}-{n}.{name}', 'wb') as fo: x.tofile(fo)
    return k, len(won)
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    with Pool(int(procs)) as p: R = p.map(part, range(int(procs)))
    print(sum(r[0] for r in R), 'turns', sum(r[1] for r in R), 'ways')
