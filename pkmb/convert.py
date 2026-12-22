"""convert.py IN OUT : a policy of the numbered kind to the named kind"""
import sys,json,zlib,base64
sys.path.insert(0,'~/wt/pokemon-balance')
import io,contextlib
from src.ai.pokemon import policy as P
B=P.BY_NUMBER
at={'bench':(1,),'use':(1,),'retreat':(1,),'ability':(1,),'energy':(1,),'evolve':(1,),'grow':(1,),'play':(1,),'give':(1,2),'in':(1,),'on':(1,),'pull':(1,),'at':(1,),'mine':(2,),'shed':(2,),'from':(1,),'lose':(1,),'back':(2,),'take':(1,),'find':(2,)}
body=json.loads(zlib.decompress(open(sys.argv[1],'rb').read())); out={'facts':P.fact_names()}
for m,v in body.items():
    m=json.loads(m)
    for i in at.get(m[0],()): m[i]=B[m[i]].name
    out[json.dumps(m,ensure_ascii=False)]=v
open(sys.argv[2],'wb').write(zlib.compress(json.dumps(out,ensure_ascii=False).encode(),9)); print(len(out))
