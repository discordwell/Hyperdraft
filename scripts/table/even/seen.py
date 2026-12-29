"""seen.py ROWS DECK least own: of the turns that take `least` or more by its own turn `own`: how much of it stood on the floor where the other side saw it, and how much came out of the hand."""
import json, sys
from src.cards.finance import floor as F
from src.engine.finance_core import CARDS
f, deck, least, by = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); A = []
for r in map(json.loads, open(f)):
    if 'err' in r or deck not in (r['a'], r['b']): continue
    i = 0 if r['a'] == deck else 1
    for T in r['T']:
        c = T['c']; fell = c[1 - i] - max(0, c[3 - i])
        if T['s'] == i and fell >= least and (T['t'] + 1) // 2 <= by and 'was' in T:
            me, foe = T['was'][i], T['was'][1 - i]
            stood = sum(a + max(0, CARDS[n].credit - d) for n, a, h, d, s, e, g in me['floor']); pl = [m[2] for m in T['m'] if m[0] == i and m[1] == 'play']
            A.append((fell, stood, sum(not x[4] for x in foe['floor']), len(foe['floor']), me['fix'].count('Ticker'), len(me['hand']), len(pl), pl.count('After Hours'), pl.count('Pump and Dump'), len(me['floor']), r['w'] == i, c[2 + i], c[i]))
m = lambda k: sum(x[k] for x in A) / len(A)
print(len(A), 'turns; taken', round(m(0), 1), '| Attack and Credit that stood there', round(m(1), 1), '| their Traders that could block', round(m(2), 2), 'of', round(m(3), 2), '| Tickers there', round(m(4), 2), '| own Traders there', round(m(9), 2), '| hand', round(m(5), 1), 'played', round(m(6), 1), '| After Hours', round(m(7), 2), 'Pump', round(m(8), 2), '| match won', round(100 * m(10)), '| own Capital', round(m(12), 1), '->', round(m(11), 1))
