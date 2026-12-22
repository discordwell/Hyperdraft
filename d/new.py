# new.py <scene n> [level] -> a match of scene n; prints its id
import json,sys,urllib.request as u
B='http://127.0.0.1:8271'
def post(p,b):
    r=u.Request(B+p,json.dumps(b).encode(),{'Content-Type':'application/json'}); return json.load(u.urlopen(r,timeout=60))
d=post('/api/table',{'game':'draft','deck':'UB','foe_deck':'WR','level':sys.argv[2] if len(sys.argv)>2 else 'regular','seed':990000+2*int(sys.argv[1])})
print(d['id'])
