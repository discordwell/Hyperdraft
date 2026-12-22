"""probe.py SNAP COUNT MATCHES nodes: what win.winning says of each sure turn, how long it takes, and of turns without"""
import sys, json, time
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W
import exact as X, see
from gen import fz
M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(sys.argv[3]))}
ok = no = extra = 0; T = []; fars = []
for r in map(json.loads, open(sys.argv[2])):
    m = M[r['seed'], r['da'], r['db'], r['A']]
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    t = time.process_time(); s = W.Search(r['seat'], int(sys.argv[4]), W.unseen_orders(f, r['seat'])); g = [W.blind(f, r['seat'])]; far = s.far(g); line = s.line(g); t = time.process_time() - t; T.append(t)
    used = int(sys.argv[4]) - s.nodes if far <= W.HOPELESS else W.GLANCE - s.nodes
    if r['sure']:
        fars.append(round(far))
        if line: ok += 1
        else: no += 1; print('MISS', r['seed'], r['da'], r['db'], 'turn', r['turn'], 'far', far, 'judge far', r['far'], 'n', r['n'], see.said(f, fz(r['sure']), r['seat'])[:300])
    elif line: extra += 1; print('EXTRA', r['seed'], r['turn'], 'won' if r['won'] else '', see.said(f, line, r['seat'])[:300] if 0 else line)
T.sort()
print('found', ok, 'missed', no, 'beyond the judge', extra, '| ms median', round(T[len(T)//2]*1000,1), '99th', round(T[len(T)*99//100]*1000,1), 'most', round(T[-1]*1000,1), 'mean', round(sum(T)/len(T)*1000,2)); print('far', sorted(fars))
