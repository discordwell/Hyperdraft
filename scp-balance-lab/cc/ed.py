import sys
src,dst=sys.argv[1:3]; t=open(src).read().strip().split('\n')
for a in sys.argv[3:]:
    key,*ch=a.split(',')
    for i,l in enumerate(t):
        w=l.split()
        if w[0]==key:
            d=dict(x.split('=') for x in w[3:])
            for c in ch:
                k,v=c.split(':'); d[k]=str(int(d.get(k,0))+int(v))
                if d[k]=='0': del d[k]
            n=sum(map(int,d.values())); assert n==30,(key,n); assert all(0<int(v)<=4 for v in d.values()),d
            t[i]=' '.join(w[:3]+[f'{k}={v}' for k,v in d.items()])
open(dst,'w').write('\n'.join(t)+'\n')
