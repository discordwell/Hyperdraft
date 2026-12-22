import json,sys,math,collections
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
P=collections.defaultdict(lambda:[0,0]);M=collections.defaultdict(lambda:[0,0]);first=0;drew=collections.Counter();won=collections.Counter();cast=collections.Counter()
for r in R:
    for s in(0,1):
        a,b=r['pairs'][s],r['pairs'][1-s]; w=1 if r['won']==s else 0.5 if r['won'] not in(0,1) else 0
        P[a][0]+=w;P[a][1]+=1;M[a,b][0]+=w;M[a,b][1]+=1
        for c in r['drew'][s]: drew[a,c]+=1; won[a,c]+=w
        for c in r['cast'][s]: cast[a,c]+=1
    first+=r['won']==0
print(len(R),'first',round(100*first/len(R),1),'turns',round(sum(r['turns'] for r in R)/len(R),1),dict(collections.Counter(r['cause'] for r in R)))
o=sorted(P,key=lambda k:-P[k][0]/P[k][1]); print('      '+' '.join(f'{b:>4}' for b in o))
for a in o: print(a,'%3d'%round(100*P[a][0]/P[a][1]),' '.join('%4d'%round(100*M[a,b][0]/M[a,b][1]) if M[a,b][1] else '   .' for b in o),P[a][1])
bad=[(a,b,round(100*M[a,b][0]/M[a,b][1]),M[a,b][1]) for a in o for b in o if M[a,b][1] and M[a,b][0]/M[a,b][1]>.6]
print('over 60:',bad)
if '-c' in sys.argv or True:
    for a in o:
        L=[(round(100*won[a,c]/drew[a,c]),c,round(100*cast[a,c]/drew[a,c])) for (x,c) in drew if x==a and drew[a,c]>9 and c not in('Plains','Island','Swamp','Mountain','Forest')]
        L.sort(); print(a,'low',L[:5],'high',L[-4:],'seldom cast',[(c,n) for w,c,n in L if n<45])
