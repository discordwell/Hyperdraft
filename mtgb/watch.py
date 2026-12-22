"""watch.py seed deckA deckB [botA botB] [maxdecisions] [-q]: a whole match, move by move"""
import gc
import sys, os, time
sys.stdout.reconfigure(line_buffering=True)
import random, collections
sys.path.insert(0, os.environ.get("TREE","~/wt/mtg-balance"))
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.ai.mtg import port as P
from src.ai.core.uncollected import uncollected
off=uncollected(); off.__enter__()
args=[a for a in sys.argv[1:] if a!="-q"]; quiet="-q" in sys.argv
seed=int(args[0]); ids=list(R._decks())
if os.environ.get("LISTS"):
    import json
    from src.decks.deck import DeckEntry
    for who,new in json.load(open(os.environ["LISTS"])).items():
        dk=R._decks()[next(i for i in ids if who in i)]; have={e.card_name:e.quantity for e in dk.mainboard}; have.update(new)
        dk.mainboard[:]=[DeckEntry(card_name=n,quantity=q) for n,q in have.items() if q]; assert sum(have.values())==60,(who,sum(have.values()))
def pick(s): return next(i for i in ids if s in i)
a,b=pick(args[1]),pick(args[2]); ba=args[3] if len(args)>3 else "hard"; bb=args[4] if len(args)>4 else "hard"; cap=int(args[5]) if len(args)>5 else 2000
m=R.build_match(seed,a,b,R.BOTS[ba](seed,a),R.BOTS[bb](seed+7,b)); g=m.game
if hasattr(g.state,"options"): g.state.options.auto_resolve_triggers=False
PORT.start(g)
seats=list(m.bots); name={seats[0]:"A",seats[1]:"B"}
st=g.state
def brief(pid):
    bf=[st.objects[o] for o in st.zones["battlefield"].objects if st.objects[o].controller==pid]
    from src.engine.queries import is_creature,get_power,get_toughness
    L=[o for o in bf if any(t.name=="LAND" for t in o.characteristics.types) and not is_creature(o,st)]
    C=[f"{o.name} {get_power(o,st)}/{get_toughness(o,st)}{'t' if o.state.tapped else ''}" for o in bf if is_creature(o,st)]
    O=[o.name for o in bf if o not in L and not is_creature(o,st)]
    return f"{st.players[pid].life} life, {len(L)} lands ({sum(not o.state.tapped for o in L)} up), [{'; '.join(C)}] {O} hand: {', '.join(st.objects[o].name for o in st.zones['hand_'+pid].objects)}"
turn=None; ms=collections.defaultdict(list); n=0
while (d:=PORT.decision(g)) is not None and n<cap:
    n+=1
    if n%12==0: gc.collect()
    if st.turn_number!=turn:
        turn=st.turn_number
        if not quiet:
            print(f"--- turn {turn} ({name.get(g.turn_manager.active_player)})"); 
            for s in seats: print(f"   {name[s]}: {brief(s)}")
    t=time.process_time(); bot=m.bots[d.seat]; x=bot.decide(g,d,PORT); dt=time.process_time()-t
    ms[(name[d.seat],d.kind)].append(dt)
    if d.kind=="main": ms[(name[d.seat],"turn",turn)].append(dt)
    lab=next((q.label for q in PORT.legal(g,d) if q.id==x.id),x.label+" ["+x.id[:60]+"]")
    ch=g.state.pending_choice
    top="" if g.stack.is_empty() else " <"+st.objects[P._source_of(g.stack.top())].name+">"
    if not quiet and not(d.kind=="respond" and x.id=="pass"): print(f"  {name[d.seat]} {g.turn_manager.step.name[:9]:<9} {d.kind:<8}{top} {(ch.choice_type+': '+(ch.prompt or '')[:50]+' ') if ch and d.kind in('choice','target') else ''}=> {lab[:150]}  ({dt:.2f}s)")
    r=PORT.apply(g,x)
    if not r.ok: print("REFUSED", d, x, r.reason); break
o=PORT.outcome(g); print("END", seed, a[:16], b[:16], ba, bb, "winner", o and o.winner and name[o.winner], o and o.cause, "turn", st.turn_number, "decisions", n)
import statistics as S
whole=[sum(v) for k,v in ms.items() if len(k)==3]
for s in "AB":
    whole=sorted(sum(v) for k,v in ms.items() if len(k)==3 and k[0]==s); one=sorted(x for k,v in ms.items() if len(k)==2 and k[0]==s for x in v)
    if whole: print(s,"turn cpu median %.2f max %.2f; one decision median %.3f max %.2f"%(S.median(whole),whole[-1],S.median(one),one[-1]))
