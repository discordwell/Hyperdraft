import sys,os,random,time; sys.path.insert(0,'/tmp/fin/snap/'+os.environ['SNAP'])
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import search as S
from collections import defaultdict
n=int(sys.argv[1]); opts=dict(x.split('=') for x in sys.argv[2:] if x.split('=')[0].isupper())
D=list(F.DECKS)
def new(seed,a,b):
    f=C.new_floor(seed,(F.deck(a),F.deck(b)))
    sec=1-f.first
    if 'SECOND' in opts: f.draw(sec,int(opts['SECOND'])-1)
    return f
w1=0;N=0;per=defaultdict(lambda:[0,0]);t=time.process_time(); pairs=[(a,b) for a in D for b in D if a!=b]
if 'AHEAD' in opts:
    old=C._begin
    def begin(f):
        old(f)
        if f.turn==2: s=f.seats[f.active]; s.cash_most+=1; s.cash+=1
    C._begin=begin
for i in range(n):
    a,b=pairs[i%30]; f=new(i,a,b); first=f.first
    r=S.play_out(f,0,turns=80); N+=1; w1+= r if first==0 else 1-r
    per[a,b][0]+=r; per[a,b][1]+=1; per[b,a][0]+=1-r; per[b,a][1]+=1
print(opts,'first',round(w1/N,3),'of',N,round(time.process_time()-t),'s')
if len(sys.argv)>2 and sys.argv[-1]=='table':
    for a in D:
        x=[per[a,b] for b in D if b!=a]; print(f'{a:13}',round(sum(p for p,_ in x)/sum(q for _,q in x),2),' '.join('  - ' if a==b else f'{per[a,b][0]/per[a,b][1]:.2f}' for b in D))
