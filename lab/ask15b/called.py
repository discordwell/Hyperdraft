"""called.py: puts other names for cards into looks/<game>.json, one entry a line. Input on stdin: `Card name = other name; another`"""
import json,sys,re
sys.path.insert(0,'~/wt/hints')
from src.wiki.entries import slug
g=sys.argv[1]; p=f'~/wt/hints/src/wiki/looks/{g}.json'; d=json.load(open(p))
for line in sys.stdin.read().splitlines():
    if ' = ' in line:
        n,v=line.split(' = '); k=n if re.match(r'[ctud]:',n) else f'c:{slug(n)}'; old=d['called'].get(k,[]); d['called'][k]=[*old,*(x.strip() for x in v.split(';') if x.strip() and x.strip() not in old)]
def part(k,v):
    if k=='same': return ' "same": '+json.dumps(v,ensure_ascii=False)
    return f' "{k}": {{\n'+',\n'.join(f'  {json.dumps(a,ensure_ascii=False)}: {json.dumps(b,ensure_ascii=False)}' for a,b in v.items())+'\n }'
open(p,'w').write('{\n'+',\n'.join(part(k,v) for k,v in d.items())+'\n}\n')
