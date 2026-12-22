import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/sdepths')
from replay import *
import src.table.games.depths as G
g,seat,deck,rest=at('f89eda0cf620483c',lambda g,d,seat,i,log:d.seat==seat and d.kind!='block' and (g.sea.turn+1)//2==6)
for v,b,e in ((0,10,14),(120,10,20),(300,10,20)):
    G.LOOK=G.LOOK._replace(rolls=v,beam=b,ends=e); t=time.time(); L=R.lines(g,seat,deck,60,5); t=time.time()-t
    f=K.weigh(R,g,seat,L,5,tries=300); print(v,b,e,round(t,1),'s',len(L)); [print('   ',f'{100*w.mean:.0f}/{w.tries}',ids(w.line)) for w in f[:3]]
