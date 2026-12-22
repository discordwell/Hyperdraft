from lib import *
import sys
c,m=new("hearthstone"); s=call("sit",code=c,name="x")[1]; h=[x for x in handles(s) if x.startswith("toss")]
c2,m2=new("mtg"); s2=call("sit",code=c2,name="x")[1]
for code,line in ((c,(h*40)[:40]),(c2,["mulligan"]*3+["keep"])):
    print("alone", call("try_moves",code=code,moves=line)[0])
seats=[]
for g in ["hearthstone"]*24:
    a,_=new(g); seats.append(a)
line=(h*40)[:40]
hs=[]
for a in seats[:1]:
    s=call("sit",code=a,name="y")[1]
stop=time.time()+75; n=[0]
def attack(a):
    s=call("look",code=a)[1]; h=[x for x in handles(s) if x.startswith("toss")]
    while time.time()<stop:
        try: call("try_moves",code=a,moves=(h*40)[:40]); n[0]+=1
        except Exception as e: print(repr(e)); return
ex=ThreadPoolExecutor(400)
for a in seats: 
    for _ in range(12): ex.submit(attack,a)
time.sleep(5)
for g in ("kindling","minecraft"):
    v,m=new(g); t0,s=call("look",code=v); hh=handles(s)
    t,p=call("play",code=v,moves=[hh[0]])
    print(g,"look",round(t0,1),"play",round(t,1),p[:120].replace("\n"," | "), "| lines came:", "WINS" in p, "NO_TIME" if "No lines could" in p else "")
print(n)
ex.shutdown()
