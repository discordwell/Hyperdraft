"""bot v bot; at each priority a bot is asked at, would a person be asked under each way of stopping, and what the bot did there"""
import sys,io,contextlib,random,collections,json; sys.path.insert(0,'/tmp/mtg/snap/c')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, stops, port as P
ids=list(R._decks()); s0,n=int(sys.argv[1]),int(sys.argv[2]); lvl=sys.argv[3]
def person(seat,**k):
    p=stops.new_person(seat); p.update(k); return p
WAYS={"every":dict(hold=True),"stops":{}, "none_but_answers":dict(stops={"you":[],"foe":["attackers","blockers"]}),
      "all_steps":dict(stops={"you":list(stops.MAY_STOP["you"]),"foe":list(stops.MAY_STOP["foe"])})}
asked=collections.Counter(); acts=collections.Counter(); lost=collections.Counter(); T=0; empty=collections.Counter(); where=collections.Counter()
for k in range(s0,s0+n):
    a,b=random.Random(k).sample(ids,2); m=R.build_match(k,a,b,R.BOTS[lvl](k,a),R.BOTS[lvl](k+7,b)); g=m.game; g.state.options.auto_resolve_triggers=False; P.PORT.start(g)
    while (d:=P.PORT.decision(g)) is not None and g.state.turn_number<50:
        act=m.bots[d.seat].decide(g,d,P.PORT)
        if d.kind in("main","respond"):
            offers=[la for la in g.priority_system.get_legal_actions(d.seat) if P._offerable(g,la)]
            did=act.id!="pass"; acts["priorities"]+=1; acts["did"]+=did
            for w,k_ in WAYS.items():
                yes=stops.asks(g,person(d.seat,**k_),offers); asked[w]+=yes; empty[w]+=yes and not did
                if did and not yes:
                    lost[w]+=1
                    if w=="stops": where[(stops.step_name(g),d.seat==g.state.active_player,g.stack.is_empty(),act.label[:50])]+=1
        else:
            acts[d.kind]+=1
        if not P.PORT.apply(g,act).ok: break
    T+=g.state.turn_number
    print(k,a[-20:],b[-20:],g.state.turn_number,flush=True)
    print(json.dumps(dict(turns=T,acts=acts,asked={w:round(v/T,2) for w,v in asked.items()},idle={w:round(v/T,2) for w,v in empty.items()},lost=lost)),flush=True)
    print(where.most_common(8),flush=True)
