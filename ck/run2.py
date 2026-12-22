import json
from cut2 import *
P=json.load(open('prompts2.json')); P1=json.load(open('prompts.json')); P={**P1,**P}
os.makedirs('raw',exist_ok=True); its=[]; import sys
only=sys.argv[2:] or list(P)
for n in only:
    p=P[n]; im=load(n); a,iou,i=sam2(n,im,p['p'],p.get('n',[]),p['c'],p.get('k')); 
    np.save(f'raw/{n}.sam.npy',a.astype(np.float16))
    if 'iso' in p:
        f=f'raw/{n}.iso.npy'
        if os.path.exists(f): s=np.load(f).astype(np.float32)
        else: s=isnet(im); np.save(f,s.astype(np.float16))
    its.append((f'{n} {iou} k{i}',on(im,a))); print(n,iou,i,flush=True)
for i in range(0,len(its),16): sheet(its[i:i+16],f'{sys.argv[1]}{i//16}.jpg')
