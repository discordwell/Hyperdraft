"""ab.py snapA snapB level secs: two versions of the code's bot.value on the CURRENT rules (plays bot A's module against bot B's)"""
import sys, importlib.util; from play import *
def load(path,name):
    src=open(path).read(); m=type(sys)(name); m.__file__=path; sys.modules[name]=m; exec(compile(src,path,"exec"),m.__dict__); return m
A=load(sys.argv[1],"botA"); Bm=load(sys.argv[2],"botB"); lv=sys.argv[3]; secs=float(sys.argv[4])
D=list(W.DECKS); rng=random.Random(9); t=time.time(); win=n=0
while time.time()-t<secs:
    a,b=rng.choice(D),rng.choice(D); s=rng.getrandbits(30)
    for side in (0,1):
        w=C.new_world((W.DECKS[a],W.DECKS[b]),s); w.log=None; r=random.Random(s)
        while w.over is None and w.turn<80:
            M=A if w.me==side else Bm; turn=w.turn
            for x in M.plan(w,w.me,M.LEVELS[lv],r):
                if x not in C.legal(w): break
                C.apply(w,x)
                if w.over is not None or w.turn!=turn: break
        win+=0.5 if w.over in (None,2) else float(w.over==side); n+=1
print(f"A {win/n:.3f} of {n} (+-{.5/n**.5:.2f})")
