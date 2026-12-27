"""strays.py RECORD...   for each play: was it the first line of the last glance, another of ours, or its own; what the chance told was"""
import json,sys,re,glob
tot={'first':0,'second-':0,'own':0}; lost=[]
for f in sys.argv[1:]:
    ids=None; names={}; n={'first':0,'second-':0,'own':0}; gaps=[]; asked=0; errs=0
    for l in open(f):
        try: d=json.loads(l)
        except ValueError: continue
        if d.get('type') not in('assistant','user'): continue
        c=d['message']['content']
        for p in c if isinstance(c,list) else []:
            if p['type']=='tool_use': 
                k=p['name'].split('__')[-1]
                if k=='play' and ids:
                    mv=p['input'].get('moves') or []
                    if isinstance(mv,str): mv=[mv]
                    hit=next((i for i,(ch,line) in enumerate(ids) if line[:len(mv)]==mv or mv[:len(line)]==line),None)
                    key='own' if hit is None else 'first' if hit==0 else 'second-'
                    n[key]+=1
                    if hit: gaps.append(ids[0][0]-ids[hit][0])
            elif p['type']=='tool_result':
                r=p['content']; r=r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)
                if 'Nothing is played yet' in r: asked+=1
                if re.search(r'cannot|not a move|no such|unknown',r[:200],re.I): errs+=1
                got=re.findall(r'WINS (\d+)%[^\n]*\n(?:[^\n]*\n)??\s+as moves: ([^\n]*)',r)
                if got: ids=[(int(a),[x.strip() for x in b.split(',')]) for a,b in got]
                elif 'WINS' in r: ids=None
    print(f.split('haiku-')[-1][:5],n,'worse by',gaps,'asked',asked,'refused',errs)
