import re,glob,json,sys
from collections import Counter
n=Counter(); ex=[]
for f in sorted(glob.glob('$LEAD/reports/strong/series-hearthstone/hearthstone-haiku-3[12]*.jsonl')):
    seed=re.search(r'haiku-(\d+)',f)[1]; last=None; sent=None
    for l in open(f):
        try: d=json.loads(l)
        except ValueError: continue
        if d.get('type') not in ('user','assistant'): continue
        c=d['message']['content']
        for p in c if isinstance(c,list) else []:
            if p['type']=='tool_result':
                r=p['content']; r=r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)
                if sent:
                    stopped='Stopped:' in r; asked='Nothing is played yet' in r
                    n['added end: '+('stopped' if stopped else 'asked' if asked else 'ended')]+=1
                    if not stopped and not asked:
                        m=re.search(r'mana left (\d+)',cur or ''); ex.append((seed,sent[0],sent[1][:200],r[:260].replace('\n',' | ')))
                    sent=None
                L=re.findall(r'^(\d)\..*\n   as moves: (.*)$',r,re.M)
                if L: last=[m.split(', ') for _,m in L]; cur=r; text=re.search(r'^1\.(.*)$',r,re.M)[1]
                elif 'YOUR MOVE' in r: last=None
            elif p['type']=='tool_use' and p['name'].endswith('play') and last:
                mv=p['input'].get('moves',[])
                if last[0][-1]!='end':
                    n['line 1 without end']+=1
                    if mv and mv[-1]=='end': sent=(text,json.dumps(mv))
                    elif mv==last[0]: n['  played as told']+=1
                else: n['line 1 with end']+=1
                last=None
print(n); 
for e in ex[:14]: print(e[0],e[1][:300]); print('    ',e[2]); print('    ->',e[3])
