"""drops.py PREFIX: lost matches turn by turn, what was told, and where it fell most: what the other side did there"""
import re,glob,json,sys
for f in sorted(glob.glob('$LEAD/reports/strong/series-hearthstone/hearthstone-haiku-%s*.jsonl'%sys.argv[1])):
    t=open(f).read()
    if 'You lost' not in t: continue
    P=[]; they=''
    for l in t.splitlines():
        try: d=json.loads(l)
        except ValueError: continue
        if d.get('type')!='user': continue
        c=d['message']['content']
        for p in c if isinstance(c,list) else []:
            if p['type']!='tool_result': continue
            r=p['content']; r=r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)
            y=re.findall(r'^- (?:They: )(.*)$',r,re.M)
            m=re.search(r'^1\. WINS (\d+)% of',r,re.M); n=re.search(r'^Your turn (\d+)\.',r,re.M)
            if y: they='; '.join(y)
            if m and n: 
                if not P or P[-1][0]!=int(n[1]): P.append([int(n[1]),int(m[1]),int(m[1]),they])
                else: P[-1][2]=int(m[1])
    you=re.search(r'You: (\w+), life',t); foe=re.search(r'They: (\w+), life',t)
    print(re.search(r'haiku-(\d+)',f)[1],you and you[1],'v',foe and foe[1],' '.join(f'{a}:{b}'+(f'>{c}' if c!=b else '') for a,b,c,_ in P))
    fall=max(((P[i][2]-P[i+1][1],P[i+1]) for i in range(len(P)-1)),default=None,key=lambda x:x[0])
    if fall and fall[0]>=20: print('     fell',fall[0],'at turn',fall[1][0],':',fall[1][3][:330])
