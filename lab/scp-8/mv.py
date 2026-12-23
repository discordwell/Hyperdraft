import json,sys,urllib.request as u
id=sys.argv[1];B='http://127.0.0.1:8491/api/table/'+id
def get(): return json.load(u.urlopen(B+'?since=0'))
p=get()
print(p['last'],p['turn'],p['over']);b=p['steps'][-1]['board'] if p['steps'] else {}
print('run',json.dumps(b.get('run'))[:500])
for i,m in enumerate(p['moves']): print(i,m['kind'],'|',m['label'],'|',m.get('placement'),'|',m.get('why_not'),'|',[k for k in m])if i<16 else 0
