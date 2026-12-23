import json, collections
R=[r for f in ('hp2','hp3','gp1') for r in map(json.loads,open(f'out/{f}.jsonl')) if r['w'] is not None]; print(len(R))
for d,e,cs in (('Bear Raid','Quick Money',['Grizzly']),('Quick Money','Vulture Fund',['After Hours','Stock Split','Overdraft','Hot Tip','Pump and Dump']),('Bear Raid','Bull Run',['Black Swan']),('Old Money','Bull Run',['Elephant']),('Vulture Fund','Quick Money',['Crash','Zombie Company','Lemmings','Night Owl','Hedgehog']),('Old Money','Vulture Fund',['Crash','Elephant','Monopoly']),('Old Money','Quick Money',['Elephant','Monopoly','Hedgehog']),('The Deep End','Quick Money',['Whale','Piranhas']),('Bull Run','Quick Money',['Buyout']),('Quick Money','Bull Run',['Overdraft']),('Vulture Fund','Bull Run',['Dead Cat Bounce','Lemmings','Phoenix','Zombie Company']),('Bear Raid','Old Money',['Downgrade','Forced Sale','Audit','Compound Interest','Black Swan']),('Old Money','Bear Raid',['Elephant']),('Vulture Fund','The Deep End',['Phoenix','Zombie Company'])):
    out=[]
    for c in cs:
        x=[0,0,0,0]
        for r in R:
            if {r['a'],r['b']}!={d,e}: continue
            i=0 if r['a']==d else 1; w=r['w']==i
            if c in r['played'][i]: x[0]+=w; x[1]+=1
            elif c in r['seen'][i]: x[2]+=w; x[3]+=1
        out.append(f"{c} {100*x[0]/max(1,x[1]):.0f}/{x[1]}|{100*x[2]/max(1,x[3]):.0f}/{x[3]}")
    print(d,'v',e,': ',', '.join(out))
