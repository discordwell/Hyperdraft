"""duel.py [NEW=hard,..] FILE.. : wins of the bot whose name is not "hard" (or contains $NEW), over all, by deck held, and deal by deal from both sides"""
import sys,os,math,collections; from res import load,sh
key=os.environ.get("NEW")
for f in sys.argv[1:]:
    n=w=0; by=collections.defaultdict(lambda:[0,0]); opp=collections.defaultdict(lambda:[0,0]); pair=collections.defaultdict(list); cpu=[0,0]; slow=[[],[]]
    for r in load(f):
        if r['bad']: print('BAD',r['bad'][:300])
        if r['win'] is None: continue
        i=0 if (key in r['A'] if key else r['A']!='hard') else 1; x=r['win']==i; n+=1; w+=x
        a,b=sh((r['a'],r['b'])[i]),sh((r['a'],r['b'])[1-i]); by[a][0]+=x; by[a][1]+=1; opp[a,b][0]+=x; opp[a,b][1]+=1; pair[r['seed']].append(x); cpu[0]+=r['used'][i]; cpu[1]+=r['used'][1-i]; slow[0].append(r['slow'])
    P=[sum(v)-1 for v in pair.values() if len(v)==2]; 
    if not n: continue
    print(f"{f}: new wins {w}/{n} = {100*w/n:.0f}%", end="; ")
    if P: m=sum(P)/len(P)/2; sd=math.sqrt(sum((p/2-m)**2 for p in P)/len(P)); print(f"{len(P)} deals from both sides: {50+100*m:.1f} +-{196*sd/math.sqrt(len(P)):.1f} (new both {sum(p==1 for p in P)}, old both {sum(p==-1 for p in P)})", end="; ")
    print(f"cpu {cpu[0]/n:.0f} v {cpu[1]/n:.0f} s, slowest {max(slow[0])}"); print("   ",{k:f"{a}/{b}" for k,(a,b) in sorted(by.items())}); 
S=('Jesk','Azor','Izzet')
for f in sys.argv[1:]:
    c=collections.defaultdict(lambda:[0,0])
    for r in load(f):
        if r['win'] is None: continue
        i=0 if sh(r['a']) in S else 1; new=(key in (r['A'],r['B'])[i] if key else (r['A'],r['B'])[i]!='hard'); c['slow decks new, field old' if new else 'slow decks old, field new'][0]+=r['win']==i; c['slow decks new, field old' if new else 'slow decks old, field new'][1]+=1
    print("   ",{k:f"{a}/{b} = {100*a/b:.0f}%" for k,(a,b) in c.items()})
