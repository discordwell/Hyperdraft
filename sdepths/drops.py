import re,os,sys,glob,json,collections
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
D=os.path.expanduser('$LEAD/reports/strong/series-depths/'); res={}
for l in open(D+'series.jsonl'):
    r=json.loads(l); res[r['seed'],r['deck']]=r
by=collections.defaultdict(list)
for rec in sorted(glob.glob(D+'depths-haiku-*.jsonl')):
    seed=int(rec.split('-haiku-')[1].split('-')[0]); r=next((v for (s,_),v in res.items() if s==seed),None)
    if not r: continue
    seen=[]; dark=[]
    for what,tool,x in texts(rec):
        if what!='back': continue
        for m in re.finditer(r'Round (\d+), (\w+) turn.*?\nYou: Flagship (\d+)/25.*\nThey: Flagship (\d+)/25',x):
            if not seen or seen[-1][:2]!=(int(m[1]),m[2]): seen.append((int(m[1]),m[2],int(m[3]),int(m[4])))
    mine=[s for s in seen if s[1]=='your']
    if len(mine)<3: continue
    lost=[(a[2]-b[2],a[0],a[2]) for a,b in zip(mine,mine[1:])]+[(mine[-1][2] if not r['won'] else 0,mine[-1][0],mine[-1][2])]
    hit=[(a[3]-b[3],a[0]) for a,b in zip(mine,mine[1:])]+[(mine[-1][3] if r['won'] else 0,mine[-1][0])]
    by[r['deck'],r['foe']].append((bool(r['won']),mine[-1][0],max(lost)[:2],max(hit)[:2])); 
for k,v in sorted(by.items()): print(k,' '.join(f"{'WON' if w else 'lost'} r{n} worst -{l[0]}@r{l[1]} best {h[0]}@r{h[1]};" for w,n,l,h in v))
