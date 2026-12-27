"""samein.py game no,no,...: puts what stands on top for the plain questions of same.py into the test, but for these numbers"""
import sys,json,subprocess; from lib import *; from same import Q,V
g=sys.argv[1]; no={int(x) for x in sys.argv[2].split(',')} if len(sys.argv)>2 else set(); qs=[q.format(**V[g]) for q in Q]; e=wiki('now',g); s=said(e)
p=f'~/wt/hints/tests/wiki/asked/{g}.json'; d=json.load(open(p)); have={q for v in d.values() for q in v}; n=0
for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
    if i in no or not f or q in have: continue
    t=s.get(f[0],(f[0],''))[0]
    if t.startswith(('CARD ','WORD ')): t=t[5:]
    d.setdefault(t,[]).append(q); n+=1
open(p,'w').write('{\n'+',\n'.join(f' {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in sorted(d.items()))+'\n}\n'); print(g,n,sum(map(len,d.values())))
