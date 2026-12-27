import json,itertools,collections
D=json.load(open('/tmp/c14j-t1.json')); 
for d,v in D.items():
    dist=collections.Counter(); ex=[]
    for i,c,moves,b in v:
        c+=1
        cards=b['cards']; ok=[m for m in moves if not m['why_not'] and m['kind'] not in('end','send','send_all')]

        hand={}
        for m in [x for x in moves if x['source']]:
            if m['source'] in cards and m['label'].rsplit(' ',1)[-1].isdigit(): hand[m['source']]=(cards[m['source']]['name'],m['kind'],int(m['label'].rsplit(' ',1)[1]))
        # parts have no price in a refused move: read the card
        for m in [x for x in moves if x['source']]:
            if m['kind']=='weld' and m['source'] not in hand: hand[m['source']]=(cards[m['source']]['name'],'weld',cards[m['source']].get('cost',99))
        S=set(); 
        for r in (1,2,3):
            for co in itertools.combinations(hand.values(),r):
                if sum(x[2] for x in co)>c: continue
                if any(x[1]=='weld' for x in co) and not any(x[1]=='build' for x in co): continue
                if all(x[1]=='run' for x in co) : continue
                S.add((sum(x[2] for x in co),tuple(sorted(x[0] for x in co))))
        best=max((s[0] for s in S),default=0); T=[s[1] for s in S if s[0]==best and best]
        dist[len(T)]+=1; ex.append(T[:3])
    print(d,dict(dist),ex)
