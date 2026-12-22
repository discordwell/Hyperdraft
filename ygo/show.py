import json,os,collections,sys
for f in sorted(os.listdir('/tmp/ygo/exp')):
    if len(sys.argv)>1 and sys.argv[1] not in f: continue
    w=n=t=s=0;c=collections.Counter();p=collections.Counter();q=collections.Counter()
    for l in open('/tmp/ygo/exp/'+f):
        a=json.loads(l); w+=a[0];n+=a[1];t+=a[2];c.update(a[3]);p.update(a[4]);q.update(a[5]);s+=a[6]
    print(f'{f:28s} {w/n:.3f} +-{(.25/n)**.5:.3f} n={n} turns {t/n:.1f} {s/n:.1f}s/game', {k:round(v/n,1) for k,v in c.items()}, {k:round(p[k]/q[k],2) for k in q})
