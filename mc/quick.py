import sys; from play import *
# quick.py mode n l0 l1 seconds
mode,l0,l1,secs=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]); D=list(W.DECKS); R=[]; t=time.time(); setup(mode); s=0
while time.time()-t<secs:
    for a in D:
        for b in D:
            if a!=b and time.time()-t<secs: R+=(job(("",a,b,[s],l0,l1)))
    s+=1
report(f"{mode} {l0} v {l1} ({time.time()-t:.0f}s)",R)
cardstats(R)
