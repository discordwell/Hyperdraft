"""seen4.py DECK FILE...: DECK's cards seen / not seen, won, apart against Dimir Azor Izzet Jesk and against the creature decks, adjusted for nothing"""
import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D=sys.argv[1]
for name,opp in (('v control',('Dimir','Azor','Izzet','Jesk')),('v creatures',('Red','Golg','Green','Simic'))):
    S=collections.defaultdict(lambda:[0,0]); n=w=0
    for r in load(sys.argv[2:]):
        for i in (0,1):
            if (r['a'],r['b'])[i]!=D or r['win'] is None or (r['a'],r['b'])[1-i] not in opp or r['a']==r['b']: continue
            n+=1; won=r['win']==i; w+=won
            for c in set(r['seen'][i])|set(r['casts'][i]): S[c][0]+=1; S[c][1]+=won
    print(D,name,w,'of',n)
    for c,(a,b) in sorted(S.items(),key=lambda x:-(x[1][1]/x[1][0]-(w-x[1][1])/max(1,n-x[1][0]))): print(f'   {c:28} seen {b}/{a} = {100*b/a:.0f}   not {w-b}/{n-a} = {100*(w-b)/max(1,n-a):.0f}')
