"""slow.py SNAP MATCHES MS: the decisions that took longer, made again without a clock on their parts"""
import sys, json, time
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W, mind as M, search as S
import random, see
from gen import fz
for r in map(json.loads, open(sys.argv[2])):
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for k, (m, ms) in enumerate(zip(r['moves'], r['times'])):
        i = C.to_move(f); who = (r['A'], r['B'])[i]
        if ms > float(sys.argv[3]) and f.phase == 'main' and 'sure=0' not in who:
            print('=====', r['seed'], r['da'], r['db'], 'turn', f.turn, ms, 'ms'); see.show(f, i)
            mind = M.Mind(i, M.LEVELS['hard'], random.Random(1)); t = time.process_time(); W.winning(f, i, 8000); a = time.process_time(); L = S.plan(mind._world(f), i, mind.level, mind.judge)[:8]; b = time.process_time(); X = mind._standing(f, L, None); c = time.process_time()
            print('sure', round(1000 * (a - t)), 'plan', round(1000 * (b - a)), 'standing', round(1000 * (c - b)), 'lines', len(L), '->', len(X))
        C.apply(f, fz(m))
