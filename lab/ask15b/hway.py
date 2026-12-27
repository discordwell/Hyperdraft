"""hway.py game < 'title | way | way': puts ways behind a question of src/wiki/hints/<game>.json, in place"""
import sys,json,pathlib,re
g=sys.argv[1]; p=pathlib.Path(f'~/wt/hints/src/wiki/hints/{g}.json'); s=p.read_text(); d=json.loads(s); 
for line in sys.stdin.read().splitlines():
    if not line.strip(): continue
    t,*ways=[x.strip() for x in line.split(' | ')]
    a=next((a for a in d['asks'] if a['ask']==t),None)
    if not a: print('NOT FOUND',t); continue
    a.setdefault('also',[]).extend(w for w in ways if w not in a['also'])
p.write_text(json.dumps(d,ensure_ascii=False,indent=1)+('\n' if s.endswith('\n') else ''))
