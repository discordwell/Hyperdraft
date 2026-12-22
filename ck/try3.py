from cut2 import *
P=json.load(open('prompts.json')); only=sys.argv[2:] or list(P); its=[]
for n in only:
    p=P[n]; im=load(n.split('@')[0]); a,iou,i=sam2(n.split('@')[0],im,p['p'],p.get('n',[]),p['c'],p.get('k')); a=clean(a,p.get('keep',1))
    its.append((f'{n} {iou} k{i}',on(im,a)))
for i in range(0,len(its),16): sheet(its[i:i+16],f'{sys.argv[1]}{i//16}.jpg')
