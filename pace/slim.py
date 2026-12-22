import json,sys
out={}
for f in sys.argv[2:]:
    d=json.load(open(f'/tmp/pace/m/{f}.json')); prev=None; steps=[]
    for s in d['steps']:
        b=s['board']; t={k:v for k,v in s.items() if k not in('board','n') and v not in (None,[],'')}
        if prev is None: t['board']=b
        else:
            ch={}
            for k,v in b.items():
                if k in('you','foe','cards'):
                    x={i:w for i,w in v.items() if prev[k].get(i)!=w or i not in prev[k]}; gone=[i for i in prev[k] if i not in v]
                    if x: ch[k]=x
                    if gone: ch['-'+k]=gone
                elif prev.get(k)!=v: ch[k]=v
            if ch: t['change']=ch
        prev=b; steps.append(t)
    out={'game':d['game'],'steps':steps}
    s=json.dumps(out,ensure_ascii=False,separators=(',',':')); print(f,len(d['steps']),len(s)//1024,'KB')
    open(f'{sys.argv[1]}/{d["game"]}.json','w').write(s)
