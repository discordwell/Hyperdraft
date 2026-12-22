"""The exact look at one turn. ``Judge(game, seat, held)``: whether a line of ``seat``'s own moves wins this turn whatever blocks come and
whatever is drawn; the other side's hand is blank, but what it has on the table (lands that wake, Food, Demolition Field) is its to use."""
from lab import *
from src.ai.core.fork import as_world
import heapq, itertools
from dataclasses import replace
C.MAX_BLOCK_SIDE=8
class Least:
    """A combat's worth: the defender's life, and nothing else but whether it is dead."""
    strikes_back=False; thin=0.0
    def __call__(s,o,seat):
        d=o.snapshot.defender; v=dict(o.life)[d]
        if d in o.lost: v=min(v,0)-1000
        return v if seat==d else -v
LEAST=Least()
def untapped_lands(st,seat): return [o for o in map(st.objects.get,st.zones["battlefield"].objects) if o.controller==seat and CardType.LAND in o.characteristics.types and not o.state.tapped]
def sleepers(g,seat):
    """Blockers the other side can wake now."""
    st=g.state; lands=untapped_lands(st,seat); mana=len(lands); out=[]
    for how,o in sorted(((w,o) for o in lands if not is_creature(o,st) and o.card_def and (w:=W._wakes(o.card_def.text or ""))),key=lambda x:-x[0][1]):
        if mana>how[0]: mana-=how[0]+1; out.append(C.Unit(o.id,seat,how[1],how[2],0,how[3],False,True,2.0))
    return out,mana
def snap(g,seat,main=True):
    """The coming combat with what the other side can still do on the table."""
    s=W.grown(C.snapshot_of(g,seat),g.state,main); foe=s.defender; st=g.state
    more,mana=sleepers(g,foe); have={u.id for u in s.units}
    units=[u if u.seat!=foe or u.id not in {m.id for m in more} else next(m for m in more if m.id==u.id) for u in s.units]
    units+=[m for m in more if m.id not in have]
    field=[st.objects[i] for i in st.zones["battlefield"].objects]
    if any(o.name=="Formidable Speaker" and o.controller==foe and not o.state.tapped and not o.state.summoning_sickness for o in field) and mana:
        units=[replace(u,can_block=True) if u.seat==foe else u for u in units]
    if any(o.name=="Demolition Field" and o.controller==foe and not o.state.tapped for o in field) and mana>=3:
        lands=sorted((u for u in units if u.seat==seat and u.can_attack and CardType.LAND in st.objects[u.id].characteristics.types and "Basic" not in str(st.objects[u.id].characteristics.supertypes)),key=lambda u:-u.power)
        if lands: units=[replace(u,can_attack=False) if u.id==lands[0].id else u for u in units]
    food=sum(1 for o in field if o.name.startswith("Food") and o.controller==foe and not o.state.tapped)
    gain=3*min(food,mana//2)
    if gain: s=replace(s,life=tuple((p,l+gain if p==foe else l) for p,l in s.life))
    return replace(s,units=tuple(units))
def end_drain(g,seat):
    st=g.state; mine=[st.objects[i] for i in st.zones["battlefield"].objects if st.objects[i].controller==seat]
    return 2*sum(1 for o in mine if o.name=="Unholy Annex") if any("Demon" in o.characteristics.subtypes for o in mine) else 0
def margin(g,seat,main=True):
    """(what is left over of the damage against the best blocks, the attack): 0 or more wins."""
    if g.is_game_over(): return (99 if g.get_winner()==seat else -999),()
    s=snap(g,seat,main); drain=end_drain(g,seat); life=dict(s.life)[s.defender]-drain
    if life<=0: return -life,()
    s=replace(s,life=tuple((p,life if p==s.defender else l) for p,l in s.life))
    able=[u for u in s.units if u.seat==seat and u.can_attack and u.power>0]
    attacks=tuple((u.id,s.defender) for u in able)
    if not attacks: return -life,()
    plan=C._BlockSolver(s,LEAST).plan(attacks,value_only=True); left=dict(plan.outcome.life)[s.defender]
    return (max(0,-left) if s.defender in plan.outcome.lost else -left),attacks
def shape(g,seat):
    st=g.state; tab=sorted((o.controller,o.name,bool(o.state.tapped),str(sorted(o.state.counters.items())),(get_power(o,st),get_toughness(o,st),o.state.damage,bool(o.state.summoning_sickness),tuple(sorted(k for k in C.KEYWORDS if has_ability(o,k,st)))) if is_creature(o,st) else ()) for o in map(st.objects.get,st.zones["battlefield"].objects))
    ch=st.pending_choice
    return str((g.turn_manager.phase,tab,sorted(st.objects[o].name for o in st.zones["hand_"+seat].objects),[p.life for p in st.players.values()],len(st.zones["graveyard_"+seat].objects),st.lands_played_this_turn if not isinstance(st.lands_played_this_turn,dict) else dict(st.lands_played_this_turn),ch and (ch.choice_type,ch.source_id,str(ch.options))))
WAIT={"Map","Map Token","Disdainful Stroke","It'll Quench Ya!","Negate","No More Lies","Spell Snare"}
class Judge:
    def __init__(s,game,seat,hand=True,seed=1,quiet=False):
        """``hand``: whether ``seat``'s hand counts (not for the other side's next turn)."""
        s.seat=seat; s.w=fork_for_seat(game,seat,PORT,random.Random(seed)) if hand else as_world(fork(game),seat); P.rush(s.w,seat); st=s.w.state
        s.known=set() if not hand else set(st.zones["hand_"+seat].objects)
        for k,z in st.zones.items():
            if k in("battlefield","exile") or k.startswith("graveyard_"): s.known|=set(z.objects)
        s.nodes=0
    def moves(s,g,known):
        st=g.state; out=[]; seen=set()
        for a in P.priority_actions(g,s.seat):
            o=st.objects.get(a.source or "")
            if a.id=="pass" or a.disabled_reason or o is None or (a.source not in known and o.zone!=ZoneType.BATTLEFIELD): continue
            if P._decode(a.id)[2].get("ab","").startswith("mana:") or o.name in WAIT: continue
            if o.name=="Three Steps Ahead" and 0 in (a.modes or ()): continue
            helps,reach=BB._intent(o); bad=False; aim=[]
            for t in a.targets:
                if t in st.players:
                    if (t==s.seat)!=(helps and not reach) and o.name!="Insatiable Avarice": bad=True
                    if o.name=="Insatiable Avarice" and t==s.seat: bad=True
                    aim.append(t); continue
                x=st.objects[t]; own=x.controller==s.seat if x.zone==ZoneType.BATTLEFIELD else x.owner==s.seat
                if x.zone==ZoneType.BATTLEFIELD and own!=bool(helps) and o.name not in("Aang's Iceberg","Marang River Regent","Formidable Speaker","Escape Tunnel"): bad=True
                aim.append((x.name,x.controller,bool(x.state.tapped),str(sorted(x.state.counters.items())),get_power(x,st) if is_creature(x,st) else 0,x.state.damage))
            if bad: continue
            key=(a.kind,o.name,P._decode(a.id)[2].get("ab",""),a.x,a.modes,str(aim),BB._state_of(o))
            if key in seen: continue
            seen.add(key); out.append(a)
        tops={}
        for a in out:
            if a.x is not None: tops[a.source]=max(tops.get(a.source,0),a.x)
        return [a for a in out if a.x is None or a.x>=tops[a.source]-3]
    def picks(s,g,known):
        """The answers to an open choice of ours; (action, known after)."""
        ch=g.state.pending_choice; ids=[i for i in map(P.option_id,ch.options or []) if isinstance(i,str)]
        lib=[i for i in ids if i in g.state.objects and g.state.objects[i].zone==ZoneType.LIBRARY]
        now=known|set(ids) if ch.choice_type=="library_search" else known
        d=PORT.decision(g); acts=PORT.legal(g,d); st=g.state; out=[]; seen=set()
        blank=lib and ch.choice_type!="library_search"
        for a in acts:
            sel=P.selection(a.id); key=str([(st.objects[i].name,st.objects[i].controller,BB._state_of(st.objects[i]),get_power(st.objects[i],st) if is_creature(st.objects[i],st) else 0) if isinstance(i,str) and i in st.objects else i for i in sel])
            if key in seen: continue
            seen.add(key); out.append((a,now))
        return out[:1] if blank else out[:24]
    def settle(s,g,known,line,depth=0):
        """Every way our own choices can go until nothing waits: [(world, known, line)]."""
        for _ in range(30):
            d=PORT.decision(g)
            if d is None: return [(g,known,line)]
            if d.kind in("choice","target"):
                if d.seat!=s.seat or g.state.pending_choice is None: return [(g,known,line)]
                opts=s.picks(g,known); out=[]
                if not opts: return []
                if len(opts)==1:
                    line=line+[(opts[0][0].id,"choose "+str([names(g,i) if isinstance(i,str) else i for i in P.selection(opts[0][0].id)]))]
                    if not PORT.apply(g,opts[0][0]).ok: return []
                    known=opts[0][1]; continue
                mold=Mold(g)
                for a,k in opts:
                    w=mold.cast(); s.nodes+=1; lab=(a.id,"choose "+str([names(g,i) if isinstance(i,str) else i for i in P.selection(a.id)]))
                    if PORT.apply(w,a).ok: out+=s.settle(w,k,line+[lab],depth+1) if depth<4 else [(w,k,line+[lab])]
                return out
            if not g.stack.is_empty() and d.kind in("main","respond"): P.let_it_happen(g); continue
            return [(g,known,line)]
        return [(g,known,line)]
    def search(s,most=600,want=1,skip=False,secs=20):
        """The first ``want`` lines that win: [(line, attack ids)]; ``s.dry``: whether everything was looked at."""
        s.dry=False; tick=itertools.count(); found=[]; seen={shape(s.w,s.seat)}; end=time.time()+secs
        m,at=margin(s.w,s.seat); s.first=m; heap=[(-m,next(tick),s.w,s.known,[],m,at)]; s.best=m
        while heap:
            _,_,g,known,line,m,at=heapq.heappop(heap)
            if m>=0:
                if s.proven(g,known,at): found.append((line,[names(g,a) for a,_ in at],m,g,known,at))
                if len(found)>=want: return found
                if g.is_game_over(): continue
            if s.nodes>most or time.time()>end: return found
            d=PORT.decision(g)
            if d is None or d.kind!="main" or d.seat!=s.seat: continue
            mold=None
            for a in s.moves(g,known):
                mold=mold or Mold(g); w=mold.cast(); s.nodes+=1
                if not PORT.apply(w,a).ok: continue
                for w2,k2,l2 in s.settle(w,known,line+[(a.id,a.label)]):
                    sh=shape(w2,s.seat)
                    if sh in seen and w2.state.pending_choice is None: continue
                    seen.add(sh); m2,at2=margin(w2,s.seat); s.best=max(s.best,m2)
                    heapq.heappush(heap,(-m2+0.3*len(l2),next(tick),w2,k2,l2,m2,at2))
        s.dry=True; return found
    def proven(s,g,known,at):
        """Played in the rules: the attack against its best blocks and against a few others, to the end of the turn."""
        if g.is_game_over(): return g.get_winner()==s.seat
        for how in range(4):
            w=fork(g); T=w.state.turn_number; rng=random.Random(how)
            for _ in range(200):
                d=PORT.decision(w)
                if d is None or w.state.turn_number!=T: break
                if d.kind=="attack":
                    can=set(w.combat_manager._get_legal_attackers(d.seat)); a=Action("attack:"+",".join(f"{x}>{t}" for x,t in at if x in can),"","attack")
                elif d.kind=="block":
                    a=worst_block(w,s.seat) if how==0 else rng.choice(PORT.legal(w,d)[:400])
                elif d.kind in("choice","target"): a=s.picks(w,known)[0][0] if d.seat==s.seat else PORT.legal(w,d)[0]
                else:
                    if not w.stack.is_empty(): P.let_it_happen(w); continue
                    a=Action("pass","","pass")
                if not PORT.apply(w,a).ok: break
            if not(w.is_game_over() and w.get_winner()==s.seat): return False
        return True
def worst_block(w,seat,score=LEAST):
    sn=C.snapshot_of(w,seat); at=tuple((a.attacker_id,a.defending_player_id) for a in w.combat_manager.combat_state.attackers)
    bl=C._BlockSolver(sn,score).plan(at).blocks
    return Action("block:"+",".join(f"{b}>{a}" for b,a in bl),"","block")
BURN={"Shock":2,"Burst Lightning":4,"Lightning Strike":3,"Lightning Helix":3,"Jeskai Revelation":4,"Insatiable Avarice":3,"Monument to Endurance":3}
GROW={"Craterhoof Behemoth","Ouroboroid","Mightform Harmonizer","Bristly Bill, Spine Sower","Nature's Rhythm","Sazh's Chocobo","Earthbender Ascension","Sapling Nursery","Fecund Greenshell"}
def near(g,seat,held=True):
    """Whether a win this turn is thinkable at all, loosely."""
    st=g.state; foe=P._other(g,seat); life=st.players[foe].life; mine=[st.objects[i] for i in st.zones["battlefield"].objects if st.objects[i].controller==seat]; hand=[st.objects[i] for i in st.zones["hand_"+seat].objects] if held else []
    grow=sum(1 for o in mine+hand if o.name in GROW); p=sum(max(0,get_power(o,st))*(2 if has_ability(o,"double_strike",st) else 1) for o in mine if is_creature(o,st))
    p+=sum(4 for o in mine if o.card_def and W._wakes(o.card_def.text or "")); p+=sum(BURN.get(o.name,0) for o in hand+mine)+sum(5 for o in hand if o.name in("Nova Hellkite","Tersa Lightshatter","Sunspine Lynx"))+sum(3 for o in mine if o.name in("Burnout Bashtronaut","Hired Claw","Unholy Annex","Ba Sing Se"))+sum(3 for o in hand if o.name in("Badgermole Cub","Demon Wall"))
    return p*(2 if grow else 1)+6*grow+3>=life

def on(w,me):
    """From our main phase, with nobody attacking or answering, to the other side's next main phase."""
    T=w.state.turn_number
    for _ in range(200):
        d=PORT.decision(w)
        if d is None: return w
        if w.state.turn_number!=T and d.kind=="main": return w
        if d.kind=="attack": a=Action("attack:","","attack")
        elif d.kind=="block": a=Action("block:","","block")
        elif d.kind in("choice","target"): a=PORT.legal(w,d)[0]
        else:
            if not w.stack.is_empty(): P.let_it_happen(w); continue
            a=Action("pass","","pass")
        if not PORT.apply(w,a).ok: return w
    return w
def answers(w,me):
    d=PORT.decision(w); st=w.state; seen=set(); out=[]
    for a in PORT.legal(w,d):
        o=st.objects.get(a.source or "")
        if a.id=="pass" or a.disabled_reason or o is None or P._decode(a.id)[2].get("ab","").startswith("mana:") or o.name in WAIT: continue
        aim=[(st.objects[t].name,st.objects[t].controller,st.objects[t].state.attacking,str(st.objects[t].state.counters)) if t in st.objects else t for t in a.targets]
        if any(t==me for t in a.targets) and o.name!="Lightning Helix": continue
        key=(a.kind,o.name,P._decode(a.id)[2].get("ab",""),a.modes,str(aim))
        if key in seen: continue
        seen.add(key); out.append(a)
    return out[:40]
def lives(w,me,at,deep):
    """Whether ``me`` can live through this attack with its best answers and blocks. ``w`` is used up."""
    T=w.state.turn_number
    for _ in range(100):
        d=PORT.decision(w)
        if d is None or w.is_game_over(): return w.get_winner()!=P._other(w,me)
        step=w.turn_manager.step
        if w.state.turn_number!=T or w.turn_manager.phase==Phase.POSTCOMBAT_MAIN: return True
        if d.kind=="attack": a=Action("attack:"+",".join(f"{x}>{t}" for x,t in at if x in set(w.combat_manager._get_legal_attackers(d.seat))),"","attack")
        elif d.kind=="block": a=worst_block(w,P._other(w,me))
        elif d.kind in("choice","target"): a=PORT.legal(w,d)[0]
        else:
            if not w.stack.is_empty(): P.let_it_happen(w); continue
            if d.seat==me and deep and step in(Step.DECLARE_ATTACKERS,Step.DECLARE_BLOCKERS) and w.combat_manager.combat_state.attackers:
                mold=None
                for b in answers(w,me):
                    mold=mold or Mold(w); x=mold.cast()
                    if PORT.apply(x,b).ok and lives(x,me,at,deep-1): return True
            a=Action("pass","","pass")
        if not PORT.apply(w,a).ok: return True
    return True
def dead(w,me,most=120):
    """At the other side's main phase: how what it has in plain sight kills ``me`` whatever ``me`` answers, or None."""
    foe=P._other(w,me)
    if w.is_game_over(): return None if w.get_winner()==me else ["over"]
    if w.turn_manager.active_player!=foe or not near(w,foe,False): return None
    j=Judge(w,foe,hand=False); f=j.search(most=most,want=2,secs=6)
    for line,who,m,g,known,at in f:
        if g.is_game_over() or not lives(fork(g),me,at,2): return [[l[1] for l in line],who,m]
    return None
def averts(g,me,most=250,secs=25):
    """(whether doing nothing at all is death, a line of ours after which it is not or None)."""
    j=Judge(g,me); foe=P._other(g,me); idle=dead(on(fork(j.w),me),me); end=time.time()+secs
    tick=itertools.count(); heap=[(0,next(tick),j.w,j.known,[])]; seen={shape(j.w,me)}
    yield idle
    if idle is None: yield []; return
    while heap and j.nodes<most and time.time()<end:
        _,_,g,known,line=heapq.heappop(heap); d=PORT.decision(g)
        if d is None or d.kind!="main" or d.seat!=me: continue
        mold=None
        for a in j.moves(g,known):
            mold=mold or Mold(g); w=mold.cast(); j.nodes+=1
            if not PORT.apply(w,a).ok: continue
            for w2,k2,l2 in j.settle(w,known,line+[(a.id,a.label)]):
                sh=shape(w2,me)
                if sh in seen: continue
                seen.add(sh)
                if w2.is_game_over(): continue
                e=on(fork(w2),me)
                if e.is_game_over() and e.get_winner()==me: yield l2; return
                m=margin(e,foe)[0] if not e.is_game_over() else 99
                if m<0 and dead(e,me) is None: yield l2; return
                heapq.heappush(heap,(m+0.2*len(l2),next(tick),w2,k2,l2))
    yield None
