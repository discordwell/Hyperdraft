"""dtake.py lane lanes GENDIR COUNTDIR tries: TREE's Hard (OLD=1 the old one) plays the turns with a sure win, and those with a visible death that a line averts, again"""
from dl import *
lane,lanes=int(sys.argv[1]),int(sys.argv[2]); gen,cd,tries=sys.argv[3],sys.argv[4],int(sys.argv[5]); level=sys.argv[6] if len(sys.argv)>6 else "hard"
ms={m["k"]:m for f in glob.glob(gen+"/?") for l in open(f) if (m:=json.loads(l))}
R=sorted((r for f in glob.glob(cd+"/?") for l in open(f) if "t" in (r:=json.loads(l)) and (r["sure"] or r.get("averted"))),key=lambda r:(r["k"],r["t"]))
for n,r in enumerate(R):
    if n%lanes!=lane: continue
    m=ms[r["k"]]; kind="win" if r["sure"] else "death"; out=[]; ts=[]; said=[]
    for q in range(tries):
        g=again(m,r["i"]); s=r["s"]; b=seatbot(MAKE,s,level,1000+17*q+r["t"]); b.patience.begin(); did=[]
        while g.over is None and g.turn==r["t"]:
            a=g.ask
            if a.seat==s: t=time.perf_counter(); mv=b.move(g); ts.append(round(time.perf_counter()-t,3)); did.append(say(g,mv))
            elif a.kind=="block":
                mv=("block",C.most_stopped(C.units(g,g.att),C.ready_blockers(g,1-s)))
                if kind=="death" or D.check_blocks(g,mv[1]) is not None: mv=("block",C.defence(g))
            elif a.kind in ("main","respond"): mv=PASS
            else: mv=("pick",a.options[0])
            D.apply(g,mv)
        out.append(g.over==s if kind=="win" else g.over==s or g.over is None and dead(g,s,4000) is False); said=did if not out[-1] or not said else said
    print(json.dumps(dict(k=r["k"],t=r["t"],kind=kind,ok=out,ts=ts,said=said)),flush=True)
