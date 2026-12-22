"""worth.py LEVEL N K [Class,..] [with=card] [max=S]: what each card is worth to its deck: the deck's share against all others with
every copy of the card replaced by another card (default wandering_healer, 3 mana 3/3), minus its share as it is."""
import sys, os, random, collections, math, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
import lab
from lab import *
from src.engine.hearthstone_core import Deck
def job(x):
    cls, out, into, foe, seat, seed, lv = x
    cards = list(decks.deck(cls).cards)
    if out: cards = [into if c == out else c for c in cards]
    mine, his = Deck(cls, tuple(cards)), decks.deck(foe)
    g = new_game((mine, his) if seat == 0 else (his, mine), seed)
    bots = [bot(lv, i, random.Random(seed * 7 + i)) for i in (0, 1)]
    while not g.over and g.turn < 120: g.do(bots[g.seat].move(g))
    return cls, out, g.winner == seat
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if '=' not in x]; kv = dict(x.split('=', 1) for x in sys.argv[1:] if '=' in x and not x.startswith('core.'))
    lv, n, k = a[0], int(a[1]), int(a[2]); who = a[3].split(',') if len(a) > 3 else C; into = kv.get('with', 'wandering_healer')
    jobs = [(c, o, into, f, seat, s * 100 + 7, lv) for s in range(n) for c in who for o in ['', *decks.LISTS[c]] for f in C if f != c for seat in (0, 1)]
    t = time.time(); W = collections.defaultdict(lambda: [0, 0]); lim = float(kv.get('max', 500))
    with Pool(k) as p:
        for c, o, w in p.imap_unordered(job, jobs, 4):
            W[c, o][0] += w; W[c, o][1] += 1
            if time.time() - t > lim: break
        for c in who:
            b = W[c, '']; base = b[0] / max(1, b[1])
            print(f"{c} {100*base:.0f}% of {b[1]} (+-{100*1.4*1.96*math.sqrt(.25/max(1, b[1])):.0f}): " + '  '.join(f"{o}{decks.LISTS[c][o]} {100*(base-W[c,o][0]/max(1,W[c,o][1])):+.0f}" for o in sorted(decks.LISTS[c], key=lambda o: W[c, o][0] / max(1, W[c, o][1]))))
        sys.stdout.flush(); os.system(f'pkill -9 -P {os.getpid()}')
