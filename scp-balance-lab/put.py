"""put.py NAME : the lab's tuned belief and weights (cc/NAME.par, .w) into the Python players"""
import json,re,sys
sys.path.insert(0,'~/wt/scp-balance')
n=sys.argv[1]; R='~/wt/scp-balance/src/ai/scp/'; L='~/scp-balance-lab/cc/'
rows=[list(map(float,l.split())) for l in open(L+n+'.w') if l.strip()]
import os
if os.path.exists(L+n+'.net'):
    v=[float(x) for x in open(L+n+'.net').read().split()]; H=24; X=52; f=lambda l:[float(f'{x:.4g}') for x in l]
    assert len(v)==H*X+H+H+X+1
    net={"in":[f(v[i*X:(i+1)*X]) for i in range(H)],"bias":f(v[H*X:H*X+H]),"out":f(v[H*X+H:H*X+2*H]),"straight":f(v[H*X+2*H:H*X+2*H+X]),"base":f([v[-1]])[0]}
    open(R+'net.json','w').write(json.dumps(net).replace('], [','],\n ['))
b=[float(x) for x in open(L+n+'.par').read().split('\n')[1].split()]
s=open(R+'quick.py').read()
for k,v in zip(('b0','bheat','bnight','bdoor','bmoved','bpool'),b[9:15]):
    s,c=re.subn(rf'\b{k}=[-0-9.]+',f'{k}={v:.3g}',s,count=1); assert c
open(R+'quick.py','w').write(s)
v=open(L+n+'.par').read().split('\n'); t=[float(x) for x in v[1].split()]; t[9:15]=[float(f'{x:.3g}') for x in t[9:15]]
open(L+'def.par','w').write(v[0]+'\n'+' '.join(map(str,t))+'\n'); 0 and open(L+'def.w','w').write('\n'.join(' '.join(f'{x:.3f}' for x in r) for r in rows)+'\n')
