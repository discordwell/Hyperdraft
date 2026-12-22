from lib import *
def prep(i):
    a,_=new("mtg"); return a
with ThreadPoolExecutor(8) as ex: seats=list(ex.map(prep,range(150)))
victims=[new("kindling")[0] for _ in range(3)]
hh=[handles(call("look",code=v)[1]) for v in victims]
line=["mulligan"]*6+["keep"]
print("alone",call("try_moves",code=seats[0],moves=line))
stop=time.time()+100; lat=[]
def attack(a):
    while time.time()<stop:
        try: lat.append(call("try_moves",code=a,moves=line)[0])
        except Exception as e: lat.append(-1); return
ex=ThreadPoolExecutor(200)
for a in seats: ex.submit(attack,a)
time.sleep(8)
for v,h in zip(victims,hh):
    t0,s=call("wait",code=v)
    t,p=call("play",code=v,moves=[h[0]])
    print("wait",round(t0,1),"play",round(t,1),p[:100].replace("\n"," | "),"| lines:", "WINS" in p, "No lines could" in p)
    print("  a page:",round(http("/api/table/games")[0],2))
ex.shutdown(); print(len(lat),max(lat),sorted(lat)[len(lat)//2])
