"""probe.py seed deckA deckB turn  : replays (no clock) the lab's match and shows what the bot whose turn it is weighed at each of its main decisions of that turn. SWAP=1: B sits first"""
import sys,os,time; os.environ.setdefault("TREE","/tmp/mtgc-snap/c0"); sys.argv,A=["lab.py","/tmp/x",'1','1','all'],sys.argv
sys.path.insert(0,"/tmp/mtgc"); import lab; from lab import *
from src.ai.mtg import bot as BB, worth as W, win
seed,a,b,T=int(A[1]),pick(A[2]),pick(A[3]),int(A[4]); order=[a,b]
k=(seed-int(os.environ.get("S0","200000")))//100
if k%2: order.reverse()
if os.environ.get("TALK"):
    from src.ai.mtg import ahead; ahead.TALK=True
off=uncollected(); off.__enter__(); mk=maker(os.environ.get("BOT","hard")); dummy=R.BOTS["hard"]
m=R.build_match(seed,order[0],order[1],dummy(seed,order[0]),dummy(seed+7,order[1])); g=m.game; seats=list(m.bots); bots={s:mk(s,seed+7*i,order[i]) for i,s in enumerate(seats)}; st=g.state; nm=dict(zip(seats,"AB"))
if os.environ.get("NOCLOCK","1")=="1":
    for x in bots.values(): x.clock=None
PORT.start(g); n=0; turn=None; last=None
def parts(w,eye,bot):
    f,_=W.fight(w,400,bot._score()); own=w.turn_manager.active_player==eye.seat; f=f if own else -f; s=W._standing(w,eye.seat); foe=P._other(w,eye.seat)
    return f"fight {f:.1f} stand {s[eye.seat]:.1f}-{s[foe]:.1f} held {W._held(w,eye,s['lands'][eye.seat],s['bodies'][eye.seat],s['makers']):.1f} open {W.open_mana(w,eye) if own else 0:.1f}"
while (d:=PORT.decision(g)) is not None and st.turn_number<=T:
    n+=1
    if n%12==0: gc.collect()
    if d.seat!=last and bots[d.seat].clock: bots[d.seat].clock.begin()
    last=d.seat
    if st.turn_number!=turn:
        turn=st.turn_number
        if turn==T: 
            for s in seats: print("  ",nm[s],brief(st,s,None))
    bot=bots[d.seat]; hasattr(bot.wm,"K") and (bot.wm.K.clear(),bot.wm.K.update(bot.knobs if st.turn_number==T else {})); show=turn==T and d.kind in("main","respond") and (os.environ.get("ALL") or g.turn_manager.active_player==d.seat)
    if show: bot.tried=[]
    t=time.process_time(); x=bot.decide(g,d,PORT); dt=time.process_time()-t
    if turn==T:
        lab_=next((q.label for q in PORT.legal(g,d) if q.id==x.id),x.label)
        if x.id!="pass" or show: print(f"== {nm[d.seat]} {g.turn_manager.step.name} {d.kind}: {lab_}  {dt:.2f}s spent {bot.spent}")
    if show and getattr(bot,"foresaw",None):
        for nd,xs in bot.foresaw: print(f"   ahead {sum(xs)/len(xs):.3f}  {[round(z,2) for z in xs]} static {nd.value:.1f}  {' + '.join(z.label[:50] for _,z in nd.line) or 'nothing'}")
        bot.foresaw=None
    if show and bot.tried:
        w=bot._world(g); eye=W.Eye.of(g,d.seat); v=bot._value(w,eye); print(f"   nothing: {v:.1f}  {parts(w,eye,bot)}")
        for nd in sorted(bot.tried,key=lambda q:-q.value)[:int(os.environ.get('TOP','14'))]:
            print(f"   {nd.value:8.1f}  {' + '.join(z.label[:60] for _,z in nd.line) if nd.line else nd.way[0].label}   | {parts(nd.world,nd.eye or eye,bot)}")
    r=PORT.apply(g,x); assert r.ok
