import json,urllib.request as u
def post(p,b):
    r=u.Request('http://127.0.0.1:8211'+p,data=json.dumps(b).encode(),headers={'Content-Type':'application/json'})
    try: return json.load(u.urlopen(r))
    except Exception as e: return e.read().decode()
m=post('/api/table',{'game':'hearthstone','level':'regular','seed':7}); p=json.load(u.urlopen(f"http://127.0.0.1:8211/api/table/{m['id']}?since=999999"))
print({k:v for k,v in p.items() if k not in('steps','moves')}); print(p['moves'][:2]); print(str(post(f"/api/table/{m['id']}/move",{'move':p['moves'][0]['id'],'at':p['last']}))[:300])
