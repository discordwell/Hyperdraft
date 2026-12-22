"""Play a table match with a sensible-ish random person and print the steps. play.py seed moves [deckA deckB] [level]"""
import sys, random, time, os, json, collections
sys.path.insert(0, os.environ.get("TREE","~/wt/mtg-balance"))
from src.table.game import Setup, table_game
from src.table.match import Match
seed, moves = int(sys.argv[1]), int(sys.argv[2])
G = table_game("mtg"); ids=[d.id for d in G.decks()]
rng = random.Random(seed)
a,b = (sys.argv[3], sys.argv[4]) if len(sys.argv)>4 else rng.sample(ids,2)
class R:
    def decide(self, game, d, port):
        c=[x for x in port.legal(game,d) if not x.disabled_reason]
        np=[x for x in c if x.kind!="pass"]
        return rng.choice(np if np and rng.random()<.7 else c)
t=time.time()
m = Match("0"*16, Setup("mtg",(a,b),seed%2,"regular",seed))
print("deal", round(time.time()-t,2), a, "v", b)
if "bot" not in sys.argv: m.bots={p:R() for p in m.bots}
W={"stop":0,"hold":.0,"mana":.02,"pass":1,"end":.25,"land":6,"cast":4,"act":.6,"send":2,"home":.1,"send_all":1,"attack":3,"combat":.3,"guard":2,"unguard":.1,"block":1.5}
seen=0; prev=[]; tm=collections.Counter(); n=0
def show():
    global seen
    for s in m.steps[seen:]:
        B=s.board; y,f=B["you"],B["foe"]
        c=B["combat"]; r=c and c["result"]
        print(f"  {s.n:3} T{B['turn']}{B['active'][0]} {B['step']:<9} {str(s.by):<4} {s.kind:<8} {s.label[:110]:<60} | {y['life']}-{f['life']} h{y['hand_size']}/{f['hand_size']} b{len(y['creatures'])}/{len(f['creatures'])} st{len(B['stack'])}" + (f" {c['stage']} {len(c['lanes'])}l -> {r and (r['you'],r['foe'],len(r['dies']))}" if c else ""))
    seen=len(m.steps)
show()
for k in range(moves):
    while True:
        t=time.time(); ok=m.foe_step(); 
        if not ok: break
        tm['foe']+=time.time()-t; n+=1
    show()
    if m.ended: print("OVER", m.ended); break
    t=time.time(); L=[x for x in m.legal() if not x.disabled_reason]; tm['legal']+=time.time()-t
    labels=[x.label for x in m.legal()]
    dup=[l for l,c in collections.Counter(labels).items() if c>1]
    if dup: print("DUP LABELS", dup)
    x=rng.choices(L,[W.get(x.kind,1) or 1e-9 for x in L])[0]
    if k%5==0:
        t=time.time(); p=m.preview(x.id); tm['preview']+=time.time()-t; tm['previews']+=1
        if not p['ok']: print("PREVIEW", p)
    t=time.time(); r=m.act(x.id); tm['act']+=time.time()-t; tm['acts']+=1
    if r: print("REFUSED", x, r)
    if p['ok'] and k%5==0 and p['sure'] and p['board']!=m.steps[-1].board:
        A,Bb=p['board'],m.steps[-1].board
        def dif(a,b,at=""):
            if isinstance(a,dict) and isinstance(b,dict): return [z for q in {**a,**b} for z in dif(a.get(q),b.get(q),at+"/"+str(q))]
            return [] if a==b else [(at,a,b)]
        print("PREVIEW WRONG", x.id, x.label, [(q,str(a_)[:90],str(b_)[:90]) for q,a_,b_ in dif(A,Bb)][:6])
show()
print({q:round(v,2) for q,v in tm.items()}, "foe moves",n, "faults", len(m.faults), "board bytes", len(json.dumps(m.steps[-1].board)))
for f in m.faults[:3]: print(f["trace"][-1500:])
