"""watch.py seed deckA deckB A B : a whole match, move by move"""
import sys; a=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/finb2'); import lab
from lab import C
def show(f):
    def row(s): return ' '.join(f"[{p.card.name} {f.attack(p)}/{f.health(p)}"+(f" D{p.debt}/{p.credit}" if p.credit or p.debt else '')+('' if not p.spent else ' z')+(' new' if p.new else '')+''.join('+'+g[1].name for g in p.gear)+(f' holds{p.mark}' if p.card.name=='Piggy Bank' else '')+']' for p in s.floor+s.fixtures)+(' FACEDOWN:'+','.join(h.card.name for h in s.hidden) if s.hidden else '')
    for i in (0,1):
        s=f.seats[i]; print(f"   {i}: cap {s.capital} cash {s.cash} hand {[c.name for _,c in s.hand]}\n      {row(s)}")
last=[None]
def trace(f,m,mv):
    if last[0]!=f.turn:
        last[0]=f.turn; print(f"== turn {f.turn} seat {m} rate {f.rate(m)} tape {f.tape[f.day:f.day+4]}"); show(f)
    names={p.id:p.card.name for s in f.seats for p in s.floor+s.fixtures+s.hidden}; names.update({i:c.name for s in f.seats for i,c in s.hand+s.discard})
    def n(x): return names.get(x,x) if isinstance(x,str) else (tuple(n(y) for y in x) if isinstance(x,tuple) else x)
    if mv[0]=='swap' : return
    print('    ',m,' '.join(str(n(x)) for x in mv))
r=lab.play(int(a[0]),a[1].replace('_',' '),a[2].replace('_',' '),a[3],a[4],trace=trace); print('WINNER',r['w'],r['turn'],r['cause'])
