"""walk.py lane lanes seconds: a random person against Regular over the served decks with 60 life each; every prompt, option and record line met, once each."""
import sys, time, random, json, re, collections
sys.path.insert(0,'~/wt/mtg')
from src.table.game import Setup
from src.table.games.mtg import GAME
from src.ai.mtg import registry as R, port as P
from src.ai.mtg.hand import HAND
from src.ai.core.uncollected import uncollected
lane,lanes,secs=map(int,sys.argv[1:4]); ids=list(R._decks()); end=time.time()+secs; k=lane-lanes; seen={}
SKIP={"stop","hold","mana","send","home","guard","unguard","send_all"}
def note(kind,text,where):
    if text.startswith(("Done:","Do not choose")): return
    key=(re.sub(r"foe|me","",kind),re.sub(r"\d+","9",re.sub(r" \(\d+ of \d+\)| #\d+","",text)))
    if text and key not in seen: seen[key]=where; print(json.dumps([kind,text,where]),flush=True)
with uncollected():
  while time.time()<end:
    k+=lanes; rng=random.Random(k); a,b=ids[k%8],ids[(k//8+k)%8]
    dealt=GAME.deal(Setup("mtg",(a,b),0,"regular",k)); g=dealt.game; me,foe=list(g.state.players)
    for p in g.state.players.values(): p.life=60
    bot=GAME.bot(foe,b,"regular",k); n=0
    while (d:=P.PORT.decision(g)) is not None and n<700 and time.time()<end:
        n+=1
        if d.seat==me:
            hd=HAND.decision(g); acts=GAME.hand.legal(g,hd); board=GAME.board(g,me); ask=board.get("ask") or {}
            on=[a for a in acts if a.kind not in SKIP]
            src=board["cards"].get(ask.get("source") or "",{}).get("name","")
            if hd.kind in("choice","target"):
                note("prompt",ask.get("prompt",""),src)
                for a in on: note("option",a.label,src)
            else:
                for a in on:
                    if a.kind not in("cast","land"): note("move:"+a.kind,a.label,hd.kind)
                    elif a.kind=="cast": note("cast",a.label.split(" on ")[0],hd.kind)
            may=[a for a in on if not a.disabled_reason]
            if hd.kind in("main",): 
                w=[a for a in may if a.kind not in("end","attack","combat")]
                may=w if w and rng.random()<.9 else may+[a for a in acts if a.kind=="send_all"]
            if hd.kind=="respond" and rng.random()<.5: may=[a for a in may if a.kind=="pass"] or may
            done=[a for a in may if a.kind=="done"]
            a=done[0] if done and rng.random()<.5 else rng.choice(may); r=GAME.hand.apply(g,a)
        else:
            a=bot.decide(g,d,GAME.port); r=GAME.port.apply(g,a)
        if not r.ok: print("REFUSED",a.id,a.label,r.reason,flush=True); break
        for h in GAME.during(g,me): note("log:"+("me" if d.seat==me else "foe")+":"+a.kind+":"+h.kind,h.label,"")
