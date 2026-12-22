from dl import *
from src.ai.draft import sure
gen="/tmp/sure-draft/g1"; every=int(sys.argv[1]); C0={}
for f in glob.glob("/tmp/sure-draft/c1/?"):
    for l in open(f):
        r=json.loads(l)
        if "t" in r: C0[(r["k"],r["t"])]=r
rows=[]; n=0
class T(sure.Sure):
    def missing(s,g):
        v=super().missing(g)
        if g.ask is not None and g.ask.kind=="main" and g.step=="main1": s.trace.append((s.looked,v))
        return v
for m in sorted((json.loads(l) for f in glob.glob(gen+"/?") for l in open(f)),key=lambda m:m["k"]):
    for t,s,i in m["turns"]:
        r=C0.get((m["k"],t)); n+=1
        if r is None or not (r["sure"] or n%every==0): continue
        g=again(m,i); h=sure.blanked(g,s); L=T(h,s,600,lambda:False); L.trace=[]; t0=time.perf_counter(); w=L.line(h); dt=time.perf_counter()-t0
        att=[u for u in C.units(h,D.can_attack(h,s))]; mana=len(D.sources(h,s))
        rows.append((r["sure"],w is not None,L.looked,round(dt,3),L.trace[0][1] if L.trace else None,min(v for _,v in L.trace) if L.trace else None,sum(u.p for u in att),mana,m["k"],t,L.trace))
import pickle; pickle.dump(rows,open("/tmp/sure-draft/trace.p","wb"))
S=[r for r in rows if r[0]]; F=[r for r in rows if not r[0]]
print("sure",len(S),"found",sum(r[1] for r in S),"nodes",sorted(r[2] for r in S if r[1])[-30:])
print("not",len(F),"time",round(sum(r[3] for r in F),1),"nodes quantiles",[sorted(r[2] for r in F)[int(len(F)*q)] for q in (.5,.75,.9,.99)],"at 600",sum(r[2]>=600 for r in F))
print("needed (missing at start, power, mana) of sure wins, most first",sorted(((r[4],r[6],r[7],r[2]) for r in S if r[1] and r[4]),reverse=True)[:24])
bad=[r for r in F if r[2]>=150]; print("failing with 150+:",len(bad),[(r[4],r[5],r[6],r[7]) for r in bad][:40])
