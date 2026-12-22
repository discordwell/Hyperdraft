import json,sys
from cut2 import *
P=json.load(open('p3.json'));its=[]
only=sys.argv[2:] or list(P)
for n in only:
    p=P[n];im=load(n);a,iou,i=sam2(n,im,p['p'],p.get('n',[]),p['c'],p.get('k'))
    np.save(f'raw/{n}.sam.npy',a.astype(np.float16))
    if 'iso' in p:
        f=f'raw/{n}.iso.npy'
        s=np.load(f).astype(np.float32) if os.path.exists(f) else isnet(im);np.save(f,s.astype(np.float16))
    g=np.clip(im.astype(np.float32)*1.35,0,255).astype(np.uint8);o=on(g,a,(235,120,235))
    its.append((f'{n} {iou} k{i}',o));print(n,iou,i,flush=True)
for i in range(0,len(its),16): sheet(its[i:i+16],f'{sys.argv[1]}{i//16}.jpg')
