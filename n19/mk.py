import json,sys
L=[]
for l in open('/tmp/nine-cards.txt'):
    p=[x.strip() for x in l.rstrip('\n').split(' | ')]
    if len(p)<7: continue
    L.append(dict(key=p[0],name=p[1],cls=p[2],kind=p[3],text=p[5],art=p[6]))
json.dump(L,open('~/lab/nine19/look/cards.json','w'))
print(len(L),{x['kind'] for x in L}, L[0])
