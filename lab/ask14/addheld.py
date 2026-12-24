"""addheld.py <folder>: a held-out writer's questions, once they are scored, join tests/wiki/asked under their right answers."""
import json,re,sys,pathlib
sys.path.insert(0,'~/lab/ask14'); import run; from label import names
d=run.L/sys.argv[1]; A=pathlib.Path(run.W)/'tests/wiki/asked'; right={}
for l in (d/'right.txt').read_text().splitlines():
    m=re.match(r'(\w+) (\d+) (?:= (.*)|-)$',l); right[m[1],int(m[2])]=[x.strip() for x in m[3].split(' ; ')] if m[3] else []
was=json.loads((d/'first.json').read_text())
for g in was:
    p=A/f'{g}.json'; s=json.loads(p.read_text()); known=set(names(run.wiki('now',g)).values())
    for i,x in enumerate(json.load(open(d/f'{g}.json')),1):
        for w in right.get((g,i),[was[g][i-1]]):
            if w not in known: print('no such answer',g,i,x['q'],'->',w); continue
            s.setdefault(w,[]); s[w]+=[x['q']] if x['q'] not in s[w] else []
    p.write_text('{\n'+',\n'.join(f" {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}" for k,v in sorted(s.items()))+'\n}\n')
