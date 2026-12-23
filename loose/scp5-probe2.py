import json,urllib.request as u,time
B='http://127.0.0.1:8413'
def api(p,b=None):
    r=u.Request(B+p,data=json.dumps(b).encode() if b else None,headers={'Content-Type':'application/json'})
    return json.load(u.urlopen(r))
def go(i,D,S):
  rank=dict(play=1,gain=8,draw=6,end_turn=9,run=8,back=0,open=1,drop=0,take=2)
  for n in range(25):
      for _ in range(100):
          p=api(f'/api/table/{i}')
          if p.get('over') or (p.get('moves') and p['turn']=='you'): break
          time.sleep(.1)
      if p.get('over'): break
      b=p['steps'][-1]['board']; short=[c for c in b['you']['hand'] if b['cards'][c].get('cost',0)>b['you']['money']]
      if short and not b['run']: print(D,S,n,b['you']['money'],len(short)); return
      0 and print(b['you']['money'],[b['cards'][c].get('cost') for c in b['you']['hand']],[m['kind'] for m in p['moves'] if not m['why_not']][:6], [m['why_not'] for m in p['moves'] if m['why_not']][:2])
      m=sorted([m for m in p['moves'] if not m['why_not']],key=lambda m:rank.get(m['kind'],4))[0]
      api(f'/api/table/{i}/move',{'move':m['id'],'at':p['last']})
for D in ('graves','serpent','corridor','redrite'):
 for S in (3,4):
  try: i=api('/api/table',{'game':'scp','level':'regular','seed':S,'deck':D,'foe_deck':'nightshift'})['id']
  except Exception as e: print(D,e); continue
  go(i,D,S)
