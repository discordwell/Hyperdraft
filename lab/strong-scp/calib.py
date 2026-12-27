import json,sys,re,glob,collections
b=collections.defaultdict(list); 
for f in sys.argv[1:]:
    t=[]; seat=None; won=None
    for l in open(f):
        try: d=json.loads(l)
        except ValueError: continue
        c=(d.get('message') or {}).get('content') if d.get('type')=='user' else None
        for p in c if isinstance(c,list) else []:
            if p['type']!='tool_result': continue
            r=p['content']; r=r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)
            m=re.search(r'You are the (guards|thieves)',r); seat=m.group(1) if m else seat
            m=re.search(r'\n\s*1\. WINS (\d+)%',r); 
            if m: t.append(int(m.group(1)))
            if 'The match is over. You' in r: won='You won' in r
    for x in t: b[seat,min(4,x//20)].append((x,won))
for k in sorted(b): v=b[k]; print(k,len(v),'told %.0f'%(sum(x for x,_ in v)/len(v)),'won %.0f'%(100*sum(bool(w) for _,w in v)/len(v)))
