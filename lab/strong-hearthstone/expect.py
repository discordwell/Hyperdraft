"""expect.py: what Hard against Hard gives the decks of a plan (balance runs G1 to G6), against what Haiku won, by match"""
import re,glob,json
from collections import defaultdict
W=defaultdict(lambda:[0,0])
for f in glob.glob('/tmp/hsb/G[1-6]-w*.txt'):
    for l in open(f):
        if l.startswith('RAW '):
            for a,b,w,*_ in json.loads(l[4:]):
                if w in (0,1): W[a,b][0]+=w==0; W[a,b][1]+=1; W[b,a][0]+=w==1; W[b,a][1]+=1
p=lambda a,b:(W[a,b][0]+2)/(W[a,b][1]+4)
print(sum(n for _,n in W.values())//2,'matches')
for n in (1,2,3,4):
    plan=dict(l.split() for l in open(f'~/lab/strong-hearthstone/plan{n}.txt')); got={}
    for f in glob.glob('$LEAD/reports/strong/series-hearthstone/hearthstone-haiku-3%d*.jsonl'%n):
        t=open(f).read(); s=re.search(r'haiku-(\d+)-',f)[1]
        if 'You won' in t or 'You lost' in t: got[s]='You won' in t
    e=[p(*plan[s].split(':')) for s in got]; g=sum(got.values()); by=defaultdict(list)
    for s,w in sorted(got.items()): d,o=plan[s].split(':'); by[d].append((o,'+' if w else '-',p(d,o)))
    print(f'plan{n}: {g} of {len(got)} = {100*g/len(got):.0f}%; an even player with these decks {100*sum(e)/len(e):.0f}%')
    for d,v in sorted(by.items()): print(f"  {d}: {sum(x[1]=='+' for x in v)} of {len(v)}, even {sum(x[2] for x in v):.1f}: "+', '.join(f'{o} {w}' for o,w,_ in v))
