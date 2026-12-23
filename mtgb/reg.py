"""reg.py DECK FILE... : every match of this deck under whatever list it held (served, a trial's, or by chance): each card's effect per 4 copies, ridge logistic, opponents and first seat beside it"""
import sys,json,collections,os; sys.path.insert(0,'/tmp/mtgb'); from fit import load,N
import numpy as np
D=sys.argv[1]; key=next(k for k,v in N.items() if v==D).replace('_','_'); L=json.load(open('/tmp/mtgb/lists/served.json'))[D]; SW=json.load(open('/tmp/mtgb/lists/sw1.json')); S3=json.load(open('/tmp/mtgb/lists/sw3.json')); FOUR=os.environ.get('FOUR')
nm={'Dimir':'7th_ub','Izzet':'izzet','Jesk':'jeskai','Azor':'azorius'}[D]
rows=[]
for f in sys.argv[2:]:
    base=dict(L); sw=(S3 if f=='sw3' else SW).get(nm,{})
    lf='/tmp/mtgb/lists/'+('x1' if f=='x1' else f[2:] if f.startswith('t_') else 'izD' if f=='sw3' else 'izbase' if f.startswith('sw') else 'none')+'.json'
    if os.path.exists(lf):
        for k,v in json.load(open(lf)).items():
            if k in key or key in k or (D=='Izzet' and k=='izzet') or (D=='Jesk' and k=='jeskai') or (D=='Dimir' and k=='7th_ub'): base.update(v)
    for r in load([f]):
        if r['win'] is None or r['a']==r['b']: continue
        for i in (0,1):
            if (r['a'],r['b'])[i]!=D: continue
            if FOUR and (r['a'],r['b'])[1-i] not in ('Red','Golg','Green','Simic'): continue
            have=dict(base)
            for s in (r.get('on') or [[],[]])[i]:
                for c,n in sw[s].items(): have[c]=have.get(c,0)+n
            rows.append((have,(r['a'],r['b'])[1-i],1 if i==0 else -1,float(r['win']==i)))
cards=sorted({c for h,*_ in rows for c in h}); cards=[c for c in cards if len({h.get(c,0) for h,*_ in rows})>1]; opp=sorted({o for _,o,_,_ in rows})
X=np.array([[h.get(c,0)/4 for c in cards]+[float(o==x) for x in opp]+[s] for h,o,s,_ in rows]); m=X[:,:len(cards)].mean(0); X[:,:len(cards)]-=m; y=np.array([r[3] for r in rows])
pr=np.array([1/0.4**2]*len(cards)+[1.0]*len(opp)+[1.0]); b=np.zeros(X.shape[1])
for _ in range(60):
    p=1/(1+np.exp(-X@b)); H=X.T@(X*(p*(1-p))[:,None])+np.diag(pr); b+=np.linalg.solve(H,X.T@(y-p)-pr*b)
C=np.linalg.inv(H); print(D,len(rows),'matches, won',int(y.sum()))
for j in sorted(range(len(cards)),key=lambda j:-b[j]): print(f"  {cards[j]:28} {25*b[j]:+5.1f} a playset (+-{49*C[j,j]**.5:.0f})   0..{max(h.get(cards[j],0) for h,*_ in rows)}")
print({o:round(100/(1+2.718**-v)) for o,v in zip(opp,b[len(cards):])})
import itertools
def rate(have):
    x=np.array([have.get(c,0)/4 for c in cards])-m; v=[1/(1+np.exp(-(x@b[:len(cards)]+b[len(cards)+k]))) for k in range(len(opp))]; return 100*sum(v)/len(v)
print('served list',round(rate(L)))
for a in sys.argv[2:]:
    pass
