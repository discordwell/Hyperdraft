import re,os,sys,glob,json
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
D=os.path.expanduser('$LEAD/reports/strong/series-depths/'); lo,hi=int(sys.argv[1]),int(sys.argv[2]); n=better=0
for rec in sorted(glob.glob(D+'depths-haiku-*.jsonl')):
    seed=int(rec.split('-haiku-')[1].split('-')[0])
    if not lo<=seed<hi: continue
    for what,tool,x in texts(rec):
        if what!='back': continue
        f=re.findall(r'^\d+\. WINS (\d+)% of (\d+) \(\+-(\d+)\)( YOUR LINE)? (.*)\n\s+as moves: (.*)$',x,re.M)
        o=[int(a[0]) for a in f if a[3]]; u=[int(a[0]) for a in f if not a[3]]
        if o and u:
            n+=1; d=max(o)-max(u); better+=d>=3
            if d>=3: print(seed,re.findall(r'Round (\d+), your',x)[-1:],max(o),max(u),[a[5] for a in f if a[3]][0],'|',[a[5] for a in f if not a[3]][0])
print(n,'weighings with own lines,',better,'better by 3 or more')
