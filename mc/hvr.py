import sys; from play import *
# hvr.py l0 l1 secs [mode]: level l0 against l1, both seats, all decks
l0,l1,secs=sys.argv[1],sys.argv[2],float(sys.argv[3]); setup(sys.argv[4] if len(sys.argv)>4 else "light")
def lv(x): return x if x in B.LEVELS else B.Level(*map(int,x.split(",")))
a_,b_=lv(l0),lv(l1); D=list(W.DECKS); rng=random.Random(3); t=time.time(); win=n=0; T=[0,0]; N=[0,0]; per=collections.defaultdict(lambda:[0,0])
while time.time()-t<secs:
    a,b=rng.choice(D),rng.choice(D); s=rng.getrandbits(30)
    for side in (0,1):
        w,tt,nn,_=match(a,b,s,*((a_,b_) if side==0 else (b_,a_))); x=0.5 if w.over in (None,2) else float(w.over==side); win+=x; n+=1
        T[0]+=tt[side]; T[1]+=tt[1-side]; N[0]+=nn[side]; N[1]+=nn[1-side]; d=(a,b)[side]; per[d][0]+=x; per[d][1]+=1
print(f"{l0} v {l1}: {win/n:.3f} of {n} (+-{.5/n**.5:.2f}) s/turn {T[0]/N[0]:.3f} {T[1]/N[1]:.3f}", {k:f"{v[0]/v[1]:.2f}" for k,v in per.items()})
