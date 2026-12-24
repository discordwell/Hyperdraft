"""ends.py <id>: plays my side of a standing match to its end over the server (blocks declared, else attack, else on), for a look at its last page"""
import json, sys, time, urllib.request as u
B='http://127.0.0.1:8997/api/table/'+sys.argv[1]
def get(since=0): return json.load(u.urlopen(f'{B}?since={since}&wait=5'))
def post(d): return json.load(u.urlopen(u.Request(B+'/move',json.dumps(d).encode(),{'content-type':'application/json'})))
n=0
while n<900:
    d=get()
    if d['over']: print(d['over'],n); break
    m=[x for x in d['moves'] if x['kind'] not in('stop','hold','unguard','guard','toss','undo')]
    if not m: time.sleep(.3); n+=1; continue
    r=lambda x: 0 if x['id'].startswith('go') or x['kind']=='attack' else 1 if x['kind'] not in('end','pass','done') else 2
    x=sorted(m,key=r)[0]
    try: post({'move':x['id'],'at':d['last']})
    except Exception as e: print(x['id'],e, getattr(e,'read',lambda:b'')()[:200]); bad=globals().get('bad',0)+1; time.sleep(.3)
    if globals().get('bad',0)>5: break
    n+=1
