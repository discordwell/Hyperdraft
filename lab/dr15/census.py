"""census.py <out.json> <matches> <procs> [secs]: every question the draft's cards ask, in matches between drafted decks (all 240 cards come up) and ready ones"""
import sys, json, os, random, time, collections, multiprocessing as mp
sys.path.insert(0, os.getcwd())
from src.engine import draft_core as D
from src.ai.draft import quick
from src.ai.draft.words import Words
from src.cards.cube import CUBE
from src.cards.cube.decks import DECKS, listed
from src.ai.draft.value import value
def deck(rng):
    spells = [c for c in CUBE if not D.CARDS[c].land] if isinstance(next(iter(CUBE)), str) else None
    cols = rng.sample('WUBRG', 2)
    names = [n for n in spells if set(D.CARDS[n].colors) <= set(cols)]
    rng.shuffle(names)
    from src.cards.cube import BASICS
    return names[:23] + [BASICS[cols[0]]] * 9 + [BASICS[cols[1]]] * 8
def what(g, a, o):
    if o is None: return 'none'
    if o is True: return 'yes'
    if o is False: return 'no'
    if isinstance(o, tuple): return o[0] + (':' + str(o[1]) if o[0] == 'mode' else '')
    if D.is_player(o): return 'me' if D.seat_of(o) == a.seat else 'them'
    if o in g.obj:
        x = g.obj[o]; z = x.zone
        return z + ('.mine' if (x.ctl if z == 'bf' else x.owner) == a.seat else '.theirs') + ('.land' if x.card.land else '')
    return 'other'
def job(seed):
    rng = random.Random(seed); out = []
    try:
        g = D.new_game((deck(rng), deck(rng)), seed); g.quiet = None
        n = 0
        while g.over is None and g.ask is not None and g.turn < 40 and n < 3000:
            a = g.ask; n += 1
            if a.kind in ('target', 'choice') and len(a.options) > 1:
                src = g.obj[a.source].card.name if a.source in g.obj else '?'
                if len(a.options) <= 8 and rng.random() < .5:
                    # how good each answer is, both sides played on in a hurry for three turns, in the same two worlds
                    pts = []
                    for o in a.options:
                        v = 0.
                        for k in range(2):
                            h = D.clone(g); h.log = None; D.apply(h, ('pick', o)); v += quick.play_out(h, a.seat, random.Random(k), 3)
                        pts.append(v / 2)
                else: pts = None
                w = Words(g, a.seat)
                out.append((src, a.kind, a.prompt, a.window, [what(g, a, o) for o in a.options], pts, [w.pick(o) for o in a.options if o is None or isinstance(o, (bool, tuple))], len(g.lib[a.seat])))
            D.apply(g, quick.move(g, rng))
    except Exception as e:
        import traceback; out.append(('ERROR', seed, traceback.format_exc()[-800:]))
    return out
if __name__ == '__main__':
    f, n, procs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); secs = float(sys.argv[4]) if len(sys.argv) > 4 else 500
    end = time.time() + secs; all_ = []
    with mp.Pool(procs) as p:
        for k, r in enumerate(p.imap_unordered(job, range(n))):
            all_ += r
            if time.time() > end: p.terminate(); break
    json.dump(all_, open(f, 'w')); print(k + 1, 'matches', len(all_), 'questions')
