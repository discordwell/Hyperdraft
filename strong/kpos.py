import json,sys,random; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table.match import Match
from src.ai.kindling import quick as Q, port as P
from src.engine import kindling_core as C
r=json.load(open('/tmp/strong/k8500.json')); su=Setup(**{**r['setup'],'decks':tuple(r['setup']['decks'])}); log=r['log']
for k in range(len(log)-1,0,-1):
    m=Match.replay('ab'*8,su,log[:k])
    if m.ended is None and m.mover==m.guest: break
st=m.game.st; me=P.SIDE[m.guest]; print(k,len(log),C.to_move(st),st.turn,st.active,st.phase,[str(x) for x in C.moves(st)])
w=st.copy(); mv=[x for x in C.moves(w) if x.source=='a4'][0]; C.do(w,mv); print('then',C.to_move(w),w.turn,w.active,w.phase,w.winner,[x.source for x in C.moves(w)])
who=C.to_move(w)[0]; print([(b.id,b.form.id,round(Q._stands(w,who,b),1),Q._arrives(w,who,b),C.left(w,b)) for b in w.sides[who].bench], 'candles',[s.candles for s in w.sides],'front',w.sides[1-who].front and (w.sides[1-who].front.form.id,C.left(w,w.sides[1-who].front)))
for x in C.moves(w):
    z=w.copy(); C.do(z,x); print(x.source,'->',z.winner,z.cause,z.sides[1-who].candles)
