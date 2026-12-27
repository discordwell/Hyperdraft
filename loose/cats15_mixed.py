import sys, random; sys.path[:0]=['~/wt/cats','~/wt/cats/tests/cards/cats']
from test_cat_house import *
from src.table.games import cats as C
seen=0
for seed in (30,31,32):
    rng=random.Random(seed); pool=[CATS[k] for k in rng.sample(sorted(CATS),28)]; heads=[HEADS[k] for k in rng.sample(sorted(HEADS),2)]
    h=E.deal(((heads[0],tuple(pool[:14])),(heads[1],tuple(pool[14:]))),seed)
    while h.phase!=E.OVER:
        before=h.copy(); h.events=[]; E.play(h,rng.choice(E.legal(h)))
        st={"you":E.score(before,0),"foe":E.score(before,1)}
        for i,b in enumerate(bs:=C.GAME.beats(before,h,None,"p1")):
            for w in st:
                n=b["set"].get(f"{w}.score",st[w])
                if n-st[w]>=3 and w not in b.get("gains",{}) and min(C._more(before,h,0 if w=="you" else 1).values())>=0:
                    seen+=1; s=0 if w=="you" else 1
                    print(seed,w,n-st[w],b["kind"],h.cats[h.trick.best].key if h.trick.best is not None else None,{h.cats[c].key:v for c,v in C._more(before,h,s).items()},[x["kind"] for x in bs])
                st[w]=n
