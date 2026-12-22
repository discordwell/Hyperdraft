"""howgoat.py SECS: Hard (60 tries) plays Goat Control against the others; when Scapegoat and Metamorphosis are played, and on what"""
import sys, os, time, collections
sys.path.insert(0, os.getcwd()); sys.path.insert(1, os.path.expanduser('$LEAD/reports/yugioh-balance'))
from multiprocessing import Pool
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from labmind import player
def one(i):
    foe = ('warrior', 'monarch', 'burn', 'dragon')[i % 4]; g = i // 4 % 2; decks = ('goat', foe) if g == 0 else (foe, 'goat')
    ps = [player('hard:tries=60', i * 2 + 1), player('hard:tries=60', i * 2 + 2)]
    d = Y.new_duel(tuple((DECKS[k].main, DECKS[k].extra) for k in decks), 700000 + i); d.silent = frozenset((0, 1)); c = collections.Counter(matches=1); when = {}
    while d.over is None and d.turn < 150:
        s = d.ask.seat; ask = d.ask.kind; mv = ps[s](d); n = d.name.get(mv[1])
        if s == g and mv[0] in ('play', 'answer') and n in ('Scapegoat', 'Metamorphosis'):
            c[n] += 1; c[f"{n} {'own' if d.active == g else 'their'} turn {mv[0]}" + (f" at {d.moment[0]}" if d.moment else '')] += 1
            if n == 'Scapegoat': when[0] = d.turn
            else:
                c['Meta on ' + d.name[mv[2][0]]] += 1; c['Meta to ' + d.name[mv[2][1]]] += 1
                if 0 in when: c[f'Meta {d.turn - when[0]} turns after Scapegoat'] += 1
        Y.take(d, mv)
    c['won'] += d.over is not None and d.over[0] == g
    return c
if __name__ == '__main__':
    end = time.time() + float(sys.argv[1]); t = collections.Counter()
    with Pool(5) as p:
        for c in p.imap_unordered(one, range(10**6)):
            t.update(c)
            if time.time() > end: p.terminate(); break
    print({k: v for k, v in t.most_common()})
