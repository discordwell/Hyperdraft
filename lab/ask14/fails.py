"""fails.py: per held2 question not right on top: the want, and the candidates with verdicts (short)."""
import json,re,sys
P='~/lab/ask14/held2/'
key=json.load(open(P+'key.json')); J=json.load(open(P+'judged-a.json'))|json.load(open(P+'judged-b.json'))
txt=open(P+'judge-a.txt').read()+'\n'+open(P+'judge-b.txt').read()
for b in re.split(r'\n?## (?=\w+-\d+\n)',txt)[1:]:
    id=b.split('\n')[0]; now=key[id]['top']['now']
    if now and J[id][now[0]]=='yes': continue
    if len(sys.argv)>1 and not any(id.startswith(a) for a in sys.argv[1:]): continue
    ls=b.split('\n'); print('##',id,'|',ls[1][7:],'|',ls[2]); 
    c={int(m[1]):m[2] for m in re.finditer(r'^  \[(\d+)\] (.*)$',b,re.M)}
    for i in now: print('   ',J[id][i],c[i][:230])
