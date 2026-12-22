import sys; import arena as a
from src.engine import finance_core as C
def show(f):
    def row(s): return ' '.join(f"[{p.card.name} {f.attack(p)}/{f.health(p)}"+(f" D{p.debt}/{p.credit}" if p.credit or p.debt else '')+('' if not p.spent else ' z')+(' new' if p.new else '')+(' '+','.join(p.words) if p.words else '')+']' for p in s.floor+s.fixtures)+(' hidden:'+','.join(h.card.name for h in s.hidden) if s.hidden else '')
    for i in (0,1):
        s=f.seats[i]; print(f"      seat{i} cap {s.capital} cash {s.cash}/{s.cash_most} hand({len(s.hand)}) {[c.name for _,c in s.hand]}\n         {row(s)}")
last=[None]
def trace(f,m,mv):
    if last[0]!=f.turn:
        last[0]=f.turn; print(f"== turn {f.turn} seat{m} rate {f.rate(m)} tape {f.tape[f.day:f.day+4]}"); show(f)
    names={p.id:p.card.name for s in f.seats for p in s.floor+s.fixtures+s.hidden}; names.update({i:c.name for s in f.seats for i,c in s.hand+s.discard})
    def n(x): return names.get(x,x) if isinstance(x,str) else (tuple(n(y) for y in x) if isinstance(x,tuple) else x)
    print('   seat',m,' '.join(str(n(x)) for x in mv))
if __name__=='__main__':
    _,seed,da,db,A,B=sys.argv[:6]
    w,fi,st,f=a.play(int(seed),da,db,A,B,trace=trace); show(f); print('winner',w,f.cause,'turn',f.turn)
