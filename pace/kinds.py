import re,sys,collections
want=sys.argv[2:] ; t=collections.defaultdict(lambda: collections.defaultdict(lambda:[0,0,0,0,0]))
b=collections.defaultdict(lambda: collections.defaultdict(lambda:[0,0]))
for l in open(sys.argv[1]):
    m=re.match(r'(\w+)-(\w+)-\d+\.json (\d+) (\w+) (.+?) "(.*)" gap (\d+) (READ|stands) (\d+) beats (\S*) \[(.*)\] server',l)
    if not m: continue
    g=m[1]
    if m[4]=='you': kind='you:'+m[5]
    else: kind=m[5]
    bs=[int(x) for x in m[10].split('+') if x]
    r=t[g][kind]; r[0]+=1; r[1]+=int(m[7]); r[2 if m[8]=='READ' else 3]+=int(m[9]); r[4]+=sum(bs)
    ks=m[11].split()
    if len(ks)==len(bs):
        for k,x in zip(ks,bs): b[g][k][0]+=1; b[g][k][1]+=x
for g in t:
    if want and g not in want: continue
    tot=sum(sum(r[1:]) for r in t[g].values())
    print('==',g,round(tot/1000),'s')
    for k,r in sorted(t[g].items(),key=lambda x:-sum(x[1][1:]))[:12]: print('   %-18s n%4d  %4.1f%%  gap %5d read %5d stand %5d beats %5d (mean ms)'%(k,r[0],100*sum(r[1:])/tot,r[1]/r[0],r[2]/r[0],r[3]/r[0],r[4]/r[0]))
    print('   beats:',', '.join('%s %dx%d'%(k,r[0],r[1]/r[0]) for k,r in sorted(b[g].items(),key=lambda x:-x[1][1])[:16]))
