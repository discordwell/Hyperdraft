import json,urllib.request as u,subprocess,time
B='http://127.0.0.1:8261/api/table/'
def post(p,b): return json.load(u.urlopen(u.Request(B+p,data=json.dumps(b).encode(),headers={'content-type':'application/json'})))
i=subprocess.check_output(['./lay.sh',open('bl.json').read()]).decode()
d=post(i+'/move',{'move':'pass','at':0})
print({k:v for k,v in d.items() if k not in('moves','decks','steps','board')}, len(d['steps']), [m['id'] for m in d['moves']][-3:]); time.sleep(1)
d=json.load(u.urlopen(B+i+'?since=0')); print(d['turn'],d['last'],[ (m['id'],m['label']) for m in d['moves']][-3:])
