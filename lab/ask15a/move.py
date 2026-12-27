"""move.py game "answer" "question"…  puts these questions under this answer in tests/wiki/asked (and takes them from any other)"""
import sys,json
g,a,*Q=sys.argv[1:]; p='~/wt/wiki-frame/tests/wiki/asked/%s.json'%g; d=json.load(open(p))
for k in list(d):
    d[k]=[q for q in d[k] if q not in Q]
    if not d[k]: del d[k]
d.setdefault(a,[]).extend(Q)
row=lambda k,v: ' %s: %s'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False))
open(p,'w').write('{\n'+',\n'.join(row(k,v) for k,v in d.items())+'\n}\n')
