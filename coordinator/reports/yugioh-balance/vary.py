"""vary.py DECK SECS TRIES "name: -1 Card, +2 Other" ...   the deck changed in different ways against the four others (TRIES 0: the quick player); run in a compiled copy"""
import sys, os, time, random, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B
def change(k, what):
    main = list(DECKS[k].main)
    for w in filter(None, (x.strip() for x in what.split(','))):
        n, name = w.split(' ', 1); assert name in Y.CARDS, name
        for _ in range(abs(int(n))): main.append(name) if n[0] == '+' else main.remove(name)
    assert len(main) == 40, (what, len(main)); return tuple(main)
def run(job):
    k, main, end, tries, seed = job; out = collections.defaultdict(list); r = random.Random(seed); others = os.environ.get('OPP', '').split(',') if os.environ.get('OPP') else [x for x in DECKS if x != k]; i = seed; mind = B.Mind(tries=tries or 60)
    while time.time() < end:
        o = others[i % len(others)]; i += 1; g = r.getrandbits(40)
        for me in (0, 1):
            ls = ((main, DECKS[k].extra), (DECKS[o].main, DECKS[o].extra)); d = Y.new_duel(ls if me == 0 else ls[::-1], g)
            if not tries: d.plain = True
            else: d.silent = frozenset((0, 1))
            while d.over is None and d.turn < 100: Y.take(d, B.think(d, d.ask.seat, r, mind) if tries else S.quick(d, r))
            out[o].append(.5 if d.over is None or d.over[0] is None else float(d.over[0] == me))
    return dict(out)
if __name__ == '__main__':
    k, secs, tries = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
    with Pool(5) as p:
        for v in sys.argv[4:]:
            main = change(k, v.split(':', 1)[1]); end = time.time() + secs; W = collections.defaultdict(list)
            for x in p.map(run, [(k, main, end, tries, 1 + i) for i in range(5)]):
                for o, w in x.items(): W[o] += w
            al = [sum(w) / len(w) for w in W.values()]
            print('%-28s %.1f  ' % (v.split(':')[0], 100 * sum(al) / len(al)), ' '.join('%s %.0f (%d)' % (o, 100 * sum(w) / len(w), len(w)) for o, w in sorted(W.items())), flush=True)
