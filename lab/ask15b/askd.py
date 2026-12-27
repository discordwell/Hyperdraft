"""askd.py game < 'title | question': adds questions to tests/wiki/asked/<game>.json"""
import sys,json,pathlib
W=pathlib.Path('~/wt/hints'); g=sys.argv[1]; p=W/f'tests/wiki/asked/{g}.json'; d=json.loads(p.read_text()); n=0
for line in sys.stdin.read().splitlines():
    if not line.strip(): continue
    t,q=[x.strip() for x in line.split(' | ')]
    if q not in d.setdefault(t,[]): d[t].append(q); n+=1
p.write_text('{\n'+',\n'.join(f' {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in sorted(d.items()))+'\n}\n'); print(n,'added',sum(map(len,d.values())))
