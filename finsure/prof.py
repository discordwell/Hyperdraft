import sys, json, cProfile, pstats
sys.path.insert(0, '/tmp/finsure/snap/plain1'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W
from gen import fz
M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open('out/a.jsonl'))}
P = []
for r in map(json.loads, open('out/a.count')):
    if r['sure'] or r['far'] > 8: continue
    m = M[r['seed'], r['da'], r['db'], r['A']]; f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    P.append((f, r['seat']))
print(len(P)); pr = cProfile.Profile(); pr.enable()
for f, s in P[:14]: W.winning(f, s, 4000)
pr.disable(); pstats.Stats(pr).sort_stats('tottime').print_stats(22)
