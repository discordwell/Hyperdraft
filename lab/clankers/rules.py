"""Rule probes on the unserved core, patched at run time only. cold = a chassis can't attack the turn it is built; bays = at most N chassis on a floor."""
import dataclasses, corebot; from corebot import *
from src.ai.clankers import combat
combat.NODES,combat.COUNTERS,combat.MAX_SUBSETS=120,3,16  # my probe only: the shipped limits take minutes on wide boards
_ef,_ru,_ma,_sn=core._enter_floor,core._ready_units,core._main_actions,combat.snapshot
def rules(cold=False,bays=0):
    core._enter_floor,core._ready_units,core._main_actions,combat.snapshot=_ef,_ru,_ma,_sn
    if cold:
        def ef(state,ctx,oid,**k):
            _ef(state,ctx,oid,**k)
            if core._card(state,oid).kind==core.CHASSIS: state.objects[oid].counters['cold']=state.turn
        core._enter_floor=ef
        core._ready_units=lambda state,seat:[o for o in _ru(state,seat) if state.objects[o].counters.get('cold')!=state.turn]
        def sn(state,*a,**k):
            s=_sn(state,*a,**k)
            return dataclasses.replace(s,units=tuple(dataclasses.replace(u,ready=False) if state.objects[u.id].counters.get('cold')==state.turn else u for u in s.units))
        combat.snapshot=sn
    if bays:
        def ma(state,seat):
            out=_ma(state,seat); full=len(core._chassis_on_floor(state,seat))>=bays
            return [dataclasses.replace(a,disabled_reason=f'Your {bays} bays are full') if full and a.kind=='play' and a.disabled_reason is None and core._card(state,a.source).kind==core.CHASSIS else a for a in out]
        core._main_actions=ma
_cold=lambda st,o: st.objects[o].counters.get('cold')==st.turn
# greedy evaluation that knows a cold chassis can't attack this turn
def ev2(st, me, w=W0):
    v=corebot._ev0(st,me,w)
    if st.result or st.phase!=core.ASSEMBLE: return v
    for o in st.seats[me].floor:
        if core.is_unit(st,o) and _cold(st,o) and not st.objects[o].exhausted: v-=core.effective_power(st,o)*w[3]
    return v
corebot._ev0=corebot.ev; corebot.ev=ev2
def shape(label,N,**r):
    rules(**r); D=list(registry._decks()); T=[];M=collections.Counter();first=0;W=collections.Counter();lead=[0,0]
    for a in D:
        for b in D:
            for i in range(N):
                st,m,h=play(100+i,a,b,pa=W1,pb=W1); T.append(st.turn); M+=m
                w=st.result.winner if st.result else None
                first+=w==SEATS[0]; W[a]+=w==SEATS[0]; W[b]+=w==SEATS[1]
                if len(h)>4 and h[4] and w: lead[1]+=1; lead[0]+=(h[4]>0)==(w==SEATS[0])
    G=len(T); T.sort(); A=sum(M[f'parts{k}'] for k in range(5))
    print(label,'games',G,'turns med',T[G//2],'p10-90',T[G//10],T[9*G//10],'first',round(first/G,2),'| per game: attackers',round(A/G,1),'carrying a part',round(1-M['parts0']/A,2),'carrying 2+',round((M['parts2']+M['parts3']+M['parts4'])/A,2),'blocks',round(M['blocks']/G,1),'destroyed',round(M['ev_destroyed']/G,1),'| leader after 5 half-turns wins',round(lead[0]/max(1,lead[1]),2),'| decks',{d[5:]:round(W[d]/(2*N*4),2) for d in D},flush=True)
W1=(1.6,.55,1.0,.8,1.0)
def weldvalue(label,N,**r):
    rules(**r); w=n=0
    for d in ('CLAN_forge','CLAN_ethos','CLAN_mirth'):
        for i in range(N):
            for seat in(0,1):
                st,m,h=play(900+i,d,d,**({'wa':False} if seat==0 else {'wb':False}),pa=W1,pb=W1); w+=bool(st.result) and st.result.winner==SEATS[seat]; n+=1
    print(label,'a bot that never welds wins',round(w/n,2),'of',n,'mirror games against one that does',flush=True)
if __name__=='__main__':
    k=sys.argv[1]; N=int(sys.argv[2]); R={'today':{},'cold':dict(cold=True),'bays3':dict(bays=3),'both':dict(cold=True,bays=3)}[k]
    (shape if sys.argv[3]=='s' else weldvalue)(k,N,**R)
