"""duel.py seconds 'W changes json' : does the bot with changes beat the bot as it is (regular level, or level named)?"""
import sys; from play import *
def duel(changes, secs=20, level="regular", seed0=0, mode="light"):
    setup(mode); base=dict(B.W); alt={**base,**changes}; D=list(W.DECKS); t=time.time(); win=n=0; s=seed0; rng0=random.Random(5)
    while time.time()-t<secs:
        s+=1
        a,b=rng0.choice(D),rng0.choice(D)
        for side in (0,1):
            w=C.new_world((W.DECKS[a],W.DECKS[b]),s); w.log=None; rng=random.Random(s)
            while w.over is None and w.turn<80:
                me=w.me; B.W.clear(); B.W.update(alt if me==side else base)
                acts=B.plan(w,me,B.LEVELS[level],rng); turn=w.turn
                for x in acts:
                    if x not in C.legal(w): break
                    C.apply(w,x)
                    if w.over is not None or w.turn!=turn: break
            win+=0.5 if w.over in (None,2) else float(w.over==side); n+=1
    B.W.clear(); B.W.update(base)
    return win,n
if __name__=="__main__":
    secs=float(sys.argv[1])
    for c in sys.argv[2:]:
        win,n=duel(json.loads(c),secs); print(f"{c}: {win/n:.3f} of {n} (+-{0.5/n**.5:.2f})",flush=True)
