"""Hard against Hard at the table; what each line of a card could do and what the bot did. count.py OUT SEEDS(a-b) [level] [pairs file or 'mine']"""
import sys, os, json, time, gc, re, traceback
TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); sys.path[:0]=[TREE]
from collections import Counter
from src.ai.mtg import port as P
from src.table.game import Setup
from src.table.games import mtg as T
from src.table.match import Match
D={"azorius":"azorius_simulacrum_netdeck","red":"mono_red_netdeck","izzet":"sc32_2026_02_03_4th_izzet_lessons_netdeck","jeskai":"jeskai_control_netdeck","golgari":"golgari_midrange_netdeck","ub":"sc64_2026_02_02_7th_ub_netdeck","landfall":"sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic":"simic_ouroboroid_netdeck"}
could, used, went, ms = Counter(), Counter(), Counter(), []
here=[None]
def key(game,a):
    pre,main,f=P._decode(a.id); st=game.state
    src=st.objects.get(a.source) if a.source else None
    name=src.name if src else "-"
    if a.kind in("attack","block"): return None
    if a.kind=="choose":
        c=st.pending_choice; s=st.objects.get(c.source_id) if c else None
        picks=P.selection(a.id)
        lab="nothing" if not picks else "some"
        if c and c.choice_type in("modal","may","counter_unless_paid","shockland","explore","choice"): lab=a.label[:60]
        return f"{s.name if s else '-'}|choose|{re.sub(chr(40)+'.*?'+chr(41),'',(c.prompt if c else '')[:50])}|{lab}"
    if a.kind=="cast": return f"{name}|cast|{f.get('ab','')}|{src.zone.name if src else ''}|modes {tuple(a.modes)}"
    if a.kind=="act": return f"{name}|act|{a.label.split(': ',1)[-1][:70]}"
    return f"{name}|{a.kind}"
real=T._BotPort.apply
def apply(self,game,a):
    if getattr(game,T._WORLD,None) is None:
        d=P.PORT.decision(game); turn=(game.state.turn_number,d.seat)
        ks={k for x in P.PORT.legal(game,d) if not x.disabled_reason and (k:=key(game,x))}
        for k in ks:
            if (turn,k) not in seen: seen.add((turn,k)); could[k]+=1
        k=key(game,a)
        if k and (turn,k,1) not in seen: seen.add((turn,k,1)); used[k]+=1
    return real(self,game,a)
T._BotPort.apply=apply
out=sys.argv[1]; lo,hi=map(int,sys.argv[2].split("-")); level=sys.argv[3] if len(sys.argv)>3 else "hard"
mine=["azorius","red","izzet","jeskai"]; al=list(D)
pairs=[(a,b) for a in mine for b in al]
if len(sys.argv)>4: pairs=[tuple(x.split(":")) for x in sys.argv[4].split(",")]
for s in range(lo,hi):
    a,b=pairs[s%len(pairs)]
    if (s//len(pairs))%2: a,b=b,a
    could.clear(); used.clear(); went.clear(); seen=set(); t=time.time(); n=0; slow=0; err=None
    try:
        m=Match(f"{s:016x}",Setup("mtg",(D[a],D[b]),None,level,s//(2*len(pairs))+7,guest=None))
        for b_ in m.bots.values(): b_.clock=None
        while m.ended is None and n<3000:
            t1=time.process_time(); 
            if not m.foe_step(): break
            slow+=time.process_time()-t1; n+=1
        for st in m.steps:
            if st.kind=="trigger" and st.board and st.board["stack"]:
                i=st.board["stack"][0]; went[f"{i['name']}|goes off|{i['text'][:70]}"]+=1
        r=dict(seed=s,decks=[a,b],winner=None if m.ended is None or m.ended.winner is None else m.seats.index(m.ended.winner),cause=m.ended.cause if m.ended else None,turns=m.game.state.turn_number,moves=n,cpu=round(slow,1),faults=[f"{f['where']} {f['trace'][-300:]}" for f in m.faults])
    except Exception:
        r=dict(seed=s,decks=[a,b],error=traceback.format_exc()[-1500:])
    r.update(could=dict(could),used=dict(used),went=dict(went))
    open(out,"a").write(json.dumps(r)+"\n")
    m=None; gc.collect()
