"""SNAP=x again.py OUT LEVEL TRIES PROCS COUNT DEATHS MATCHES   the bot plays the marked turns again, at the table's clock"""
import os, sys, json, time, random
sys.path.insert(0, os.path.expanduser(f"~/lab/hs-sure-snap/{os.environ['SNAP']}"))
from src.table import patience
class T: monotonic = staticmethod(time.process_time)
patience.time = T
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
import multiprocessing as mp
from dataclasses import replace
def spec(x):
    name, _, rest = x.partition(':'); lv = B.LEVELS[name]
    for y in filter(None, rest.split(',')):
        k, v = y.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return lv
def one(a):
    m, ts, level, tries = a; out = []
    g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); last = -1
    for mv in m['moves']:
        if g.phase == 'main' and g.turn != last:
            last = g.turn
            if g.turn in ts:
                for k in range(tries):
                    n, seat = g.clone(), g.active; b = B.Bot(seat, spec(level), random.Random(m['seed'] * 1000 + g.turn * 10 + k)); b.clock = patience.Patience(level.partition(':')[0]); b.clock.begin()
                    did, c0, big = [], time.process_time(), 0
                    while not n.over and n.turn == last:
                        c = time.process_time(); x = b.move(n); big = max(big, time.process_time() - c); did.append(tuple(x)); n.blind = False; n.do(x)
                    out.append(dict(seed=m['seed'], turn=last, k=k, did=did, ms=round(1000 * (time.process_time() - c0)), big=round(1000 * big)))
        g.do(C.Move(*mv))
    return out
if __name__ == '__main__':
    out, level, tries, procs = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    want = {}
    for p in sys.argv[5:7]:
        for x in map(json.loads, open(p)):
            if x.get('line') or x.get('way'): want.setdefault(x['seed'], set()).add(x['turn'])
    J = [(m, want[m['seed']], level, tries) for m in map(json.loads, open(sys.argv[7])) if m['seed'] in want]
    ms, big = [], []
    with mp.Pool(procs) as p, open(out, 'w') as fo:
        for r in p.imap_unordered(one, J, 1):
            for x in r: fo.write(json.dumps(x) + '\n'); ms.append(x['ms']); big.append(x['big'])
    ms.sort(); big.sort(); n = len(ms)
    print(f"{os.environ['SNAP']} {level}: {n} turns played; ms a turn: mean {sum(ms)/n:.0f} median {ms[n//2]} 99th {ms[n*99//100]} most {ms[-1]}; the longest move: median {big[n//2]} 99th {big[n*99//100]} most {big[-1]}")
