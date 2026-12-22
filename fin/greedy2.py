import sys,os,random,time,json; sys.path.insert(0,'/tmp/fin/snap/'+os.environ['SNAP'])
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import search as S
from collections import defaultdict
D=list(F.DECKS); pairs=[(a,b) for a in D for b in D if a!=b]
per=defaultdict(lambda:[0,0]); firsts={k:[0,0] for k in ('now','card','cash')}
old=C._begin; opt='now'
def begin(f):
    old(f)
    if f.turn==2 and opt=='cash': s=f.seats[f.active]; s.cash_most+=1; s.cash+=1
C._begin=begin
i=0
while True:
    for opt in ('now','card','cash'):
        a,b=pairs[i%30]; f=C.new_floor(i,(F.deck(a),F.deck(b))); first=f.first
        if opt=='card': f.draw(1-first)
        r=S.play_out(f,0,turns=80); firsts[opt][0]+= r if first==0 else 1-r; firsts[opt][1]+=1
        if opt!='cash':
            for x,y,v in ((a,b,r),(b,a,1-r)): per[x,y][0]+=v; per[x,y][1]+=1
    i+=1
    if i%30==0:
        with open('/tmp/fin/greedy2.txt','w') as o:
            print({k:(round(w/n,3),n) for k,(w,n) in firsts.items()},file=o)
            for a in D:
                x=[per[a,b] for b in D if b!=a]; print(f'{a:13}',round(sum(p for p,_ in x)/sum(q for _,q in x),2),' '.join('  - ' if a==b else f'{per[a,b][0]/max(1,per[a,b][1]):.2f}' for b in D),file=o)
    if i>=900: break
