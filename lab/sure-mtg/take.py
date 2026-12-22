"""take.py lane lanes seconds GENDIR WINS DEATHS tries [seed] [tier]: TREE's Hard plays each of those turns again, against a side that only blocks (its best). WINS or DEATHS may be -"""
from judge import *
import glob
lane,lanes,secs,src,wd,dd,tries=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),*sys.argv[4:7],int(sys.argv[7]); s0=int(sys.argv[8]) if len(sys.argv)>8 else 1; tier=sys.argv[9] if len(sys.argv)>9 else "hard"; end=time.time()+secs
ms={m["k"]:m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") for m in [json.loads(l)]}
def rd(d): return [] if d=="-" else [r for f in glob.glob(d+"/?") for l in open(f) if l.startswith("{") and "T" in (r:=json.loads(l)) and not(d==wd and any("Map" in l[1] for l in r["line"] or []))]
jobs=[("win",r) for r in rd(wd) if r["sure"]]+[("death",r) for r in rd(dd) if r["averted"] and not r["sure"]]
jobs.sort(key=lambda j:(j[1]["k"],j[1]["T"],j[0])); jobs=jobs[lane::lanes]
def turn(w,seat,kind,seed):
    g=w.g; foe=P._other(g,seat); T=g.state.turn_number; b=bot(seat,tier,seed); b.patience.begin(); ts=[]; said=[]
    for _ in range(400):
        d=PORT.decision(g)
        if d is None or g.is_game_over(): break
        if g.state.turn_number!=T and (d.kind=="main" or kind=="win"): break
        if d.seat==seat and g.state.turn_number==T:
            t=time.perf_counter(); a=ask(b,g,d); ts.append(round(time.perf_counter()-t,3))
            if a.kind not in("pass",): said.append(a.label)
        elif d.kind=="block":
            a=worst_block(g,seat) if d.seat==foe and kind=="win" else Action("block:"+",".join(f"{x}>{y}" for x,y in C.plan_blocks(C.snapshot_of(g,seat),tuple((q.attacker_id,q.defending_player_id) for q in g.combat_manager.combat_state.attackers),W.SCORE).blocks),"","block")
        elif d.kind in("choice","target") and g.state.pending_choice is not None: a=Action(P.chosen(P._their_choice(g,g.state.pending_choice)),"","choose")
        else: a=Action("pass","","pass")
        r=w.apply(a.id)
        if not r.ok:
            if a.kind=="block" and w.apply("block:").ok: continue
            return None,ts,said+[f"REFUSED {a.id} {r.reason}"]
    if g.is_game_over(): return g.get_winner()==seat,ts,said
    if kind=="win": return False,ts,said
    return dead(g,seat) is None,ts,said
for kind,r in jobs:
    if time.time()>end: break
    m=ms[r["k"]]
    for q in range(tries):
        w=again(m,r["i"])
        ok,ts,said=turn(w,w.seats[r["s"]],kind,1000*s0+17*q+r["T"])
        print(json.dumps(dict(kind=kind,k=r["k"],T=r["T"],q=q,ok=ok,ts=ts,said=said)),flush=True); del w; gc.collect()
print(json.dumps(dict(end=1)))
