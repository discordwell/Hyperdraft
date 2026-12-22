import sys; sys.path.insert(0,'/tmp/kin')
from abl import *
tot=collections.Counter(); N=720; T=[]; ff=[0,0]; b=0; left=0
def obs(st,w,m):
    tot[m.kind]+=1
    if m.kind=='feed' and any(g[0]==m.source for g in st.sides[w].ghosts): tot['own ghost']+=1
    if m.kind=='feed' and any(g[0]==m.source for g in st.sides[1-w].ghosts): tot['their ghost']+=1
ds=list(DECKS)
for i in range(N):
    st,f=match(ds[i%6],ds[i//6%6],i,obs=obs); T.append(st.turn); b+=st.winner==0
    if f is not None: ff[0]+=st.winner!=f; ff[1]+=1
    if st.winner is not None: left+=st.sides[st.winner].candles
T.sort(); print(os.path.basename(ROOT),'turns',T[N//10],T[N//2],T[9*N//10],'begins',round(b/N,3),'first loses',round(ff[0]/ff[1],3),'winner left',round(left/N,2),{k:round(v/N,1) for k,v in tot.items()})
