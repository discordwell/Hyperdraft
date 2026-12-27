import json,urllib.request as u,sys
B='http://127.0.0.1:8651'
for s in range(1,41):
    q=u.Request(B+'/api/table',json.dumps({'game':'yugioh','level':'hard','seed':s,'deck':'burn','foe_deck':'monarch'}).encode(),{'Content-Type':'application/json'})
    i=json.load(u.urlopen(q))['id']
    P=json.load(u.urlopen(f'{B}/api/table/{i}?since=-1')); b=P['steps'][-1]['board']
    h=[b['cards'].get(c if isinstance(c,str) else c.get('id'),{}).get('name') if not (isinstance(c,dict) and 'name' in c) else c['name'] for c in b['you']['hand']]
    print(s,i,b['own_turn'],P['turn'],h)
