import sys,json
sys.path.insert(0,'~/wt/next')
from src.cards.finance import floor as F
from src.engine import finance_core as C
w=json.load(open('~/wt/next/src/ai/finance/judge.json'))
used={c for d in F.DECKS.values() for c in d}
print('no floor/hand weight:',[n for n in sorted(used) if not w.get('floor.'+n) and not w.get('hand.'+n)])
print('no hand:',[n for n in sorted(used) if not w.get('hand.'+n)])
print('unused cards:',sorted(set(C.CARDS)-used))
