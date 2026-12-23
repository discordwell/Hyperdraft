import json,urllib.request as u,time,sys
B='http://127.0.0.1:8412/api/table'
def post(p,d):
    try: return json.load(u.urlopen(u.Request(B+p,json.dumps(d).encode(),{'Content-Type':'application/json'})))
    except u.HTTPError as e: print(e.read()[:400]); raise
m=post('',{'game':'kindling','level':'regular','seed':920006,'deck':'storm','foe_deck':'fen'})
i=m['id']; time.sleep(1); p=json.load(u.urlopen(f'{B}/{i}?since=-1'))
mv=[x for x in p['moves'] if x['kind']=='attack'][0]; print(mv['id'])
r=post(f'/{i}/move',json.loads(sys.argv[1].replace('MOVE',mv['id']).replace('99',str(p['steps'][-1]['n']))))
time.sleep(3); p=json.load(u.urlopen(f'{B}/{i}?since=-1'))
for s in p['steps'][:4]: b=s['board']; print(s['n'],s['by'],s['kind'],s['label'][:50],'|',b['deciding'],b['whose'],b.get('turn_of'),b['foe']['front'],[x['kind'] for x in s['beats']])
