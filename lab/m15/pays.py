import sys; sys.path.insert(0,'~/lab/m15')
from at import match
P='~/lab/critic12/ids/f35a0cb9f6f24701.json'
for n in (108,110,118,151):
    try: m,log=match(P,n)
    except Exception as e: print(n,'replay',repr(e)[:200]); continue
    st=m.game.state
    before={o for o in st.zones['battlefield'].objects if not st.objects[o].state.tapped}
    m.act(log[n]); st=m.game.state
    print(n,log[n],'  tapped',[ (st.objects[o].name,o) for o in before if o in st.zones['battlefield'].objects and st.objects[o].state.tapped])
