import json
O=json.load(open('/tmp/mch/out.json'));T=sorted((o['turn']//2+1) for o in O)
n=len(T);print(n,[T[int(n*q)] for q in(.05,.1,.25,.5,.75,.9,.95)],'5..9:',sum(5<=t<=9 for t in T)/n)
print('oil ends',sum(o['cause']=='compleated' for o in O)/n)
S=[(o,s) for o in O if o['over'] in(0,1) for s in(0,1)]
w=lambda l:(len(l),round(sum(o['over']==s for o,s in l)/max(1,len(l)),2))
for d in ['builder','miner','raider','compleated','horrors']:
    L=[(o,s) for o,s in S if o['decks'][s]==d]
    print(d,w(L),'cave',round(sum(o['cave'][s] for o,s in L)/sum(o['trips'][s] for o,s in L),2),'bare of cave',round(sum(o['cavebare'][s] for o,s in L)/max(1,sum(o['cave'][s] for o,s in L)),2),
     'gaps0',w([x for x in L if x[0]['gaps'][x[1]]==0 and x[0]['decks'][1-x[1]]!='builder']),'gaps>3',w([x for x in L if (x[0]['gaps'][x[1]] or 0)>3 and x[0]['decks'][1-x[1]]!='builder']),
     'loser had no bed at end by breaking', sum(o['nobed'][s] and o['over']==1-s for o,s in L),'lost',sum(o['over']==1-s for o,s in L))
M=[(o,s) for o,s in S if o['decks'][s]=='miner']
A=[(o,s) for o,s in M if o['armor'][s] is not None and (o['sword'][s] is None or o['armor'][s]<=o['sword'][s])]
B=[(o,s) for o,s in M if o['sword'][s] is not None and (o['armor'][s] is None or o['sword'][s]<o['armor'][s])]
print('armor first',w(A),'sword first',w(B),'neither',w([x for x in M if x not in A and x not in B]))
print('first-two trips by lane', {d:[sum(1 for o,s in S if o['decks'][s]==d and len(o['caveTr'][s])>0 and o['caveTr'][s][0]==l) for l in range(3)] for d in ['builder','miner','raider','compleated','horrors']})
