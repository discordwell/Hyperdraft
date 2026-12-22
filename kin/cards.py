import sys; sys.path.insert(0,'/tmp/kin')
from qk import *
ds=list(DECKS); n=int(sys.argv[1]); use=collections.defaultdict(collections.Counter); won=collections.defaultdict(collections.Counter); fed=collections.defaultdict(collections.Counter); dw=collections.Counter(); dn=collections.Counter()
for i in range(n):
    x,y=ds[i%6],ds[i//6%6]; got=(collections.Counter(),collections.Counter()); fd=(collections.Counter(),collections.Counter())
    def obs(st,w,m):
        if m.kind=='grow': got[w][m.form]+=1
        elif m.kind in('lay','play','open','feed'):
            c=next((c for j,c in st.sides[w].hand if j==m.source),None)
            if c: (fd if m.kind=='feed' else got)[w][c.id]+=1
            if m.form: got[w][m.form]+=1
    st,_=match(x,y,i,obs=obs)
    for w,d in enumerate((x,y)):
        if x==y: continue
        dn[d]+=1; dw[d]+=st.winner==w
        for c,k in got[w].items(): use[d][c]+=k; won[d][c,'n']+=1; won[d][c,'w']+=st.winner==w
        fed[d].update(fd[w])
for d in ds:
    print(f"\n{d} {100*dw[d]/dn[d]:.0f}%:",' '.join(f"{c}{'*%d'%DECKS[d].counts[c] if c in DECKS[d].counts else ''} {use[d][c]/dn[d]:.2f}/{100*won[d][c,'w']/max(1,won[d][c,'n']):.0f}%"+(f"(fed {fed[d][c]/dn[d]:.1f})" if c in fed[d] else '') for c,_ in use[d].most_common()))
    miss=[c for c in DECKS[d].counts if not use[d][c]]; print('   never:',miss)
