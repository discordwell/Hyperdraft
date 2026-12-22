import re,os,sys,glob,json,collections
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
D=os.path.expanduser('$LEAD/reports/strong/series-depths/'); lo,hi=int(sys.argv[1]),int(sys.argv[2])
won={(json.loads(l)['seed'],):json.loads(l) for l in open(D+'series.jsonl')}
b=collections.defaultdict(lambda:[0,0.,0]); t=collections.defaultdict(lambda:[0,0,0.])
for rec in sorted(glob.glob(D+'depths-haiku-*.jsonl')):
    seed=int(rec.split('-haiku-')[1].split('-')[0]); r=won.get((seed,))
    if not r or not lo<=seed<hi: continue
    at=None; seen=set(); best={}; took=0
    for what,tool,x in texts(rec):
        if what!='back': continue
        m=re.findall(r'Round (\d+), your turn',x); f=re.search(r'^1\. WINS (\d+)%',x,re.M)
        if m and f and int(m[-1]) not in seen:
            seen.add(int(m[-1])); p=int(f[1]); k=min(p//20,4); b[k][0]+=1; b[k][1]+=p; b[k][2]+=bool(r['won'])
print(' | '.join(f'said {v[1]/v[0]:.0f} was {100*v[2]/v[0]:.0f} (n {v[0]})' for k,v in sorted(b.items())))
