"""hardends.py ROWS [DOORS-OUT]: where the lost runs of a file of whole runs (play-build) ended and the health they came with; what each fight of Acts 2 and 3 took, by tier and by name; with DOORS-OUT also a file of the boards held at the first fight of Act 3 and at each last fight (deck, relics, gold, health), one line a door"""
import json,sys,collections
R={}
for l in open(sys.argv[1]):
    r=json.loads(l)
    if r.get('result') in('won','lost'): R[r['seed']]=r
R=[R[s] for s in sorted(R)]; L=[r for r in R if r['result']=='lost']; m=lambda v:sum(v)/len(v)
print(len(R),'runs, won',len(R)-len(L),'| lost by act',sorted(collections.Counter(r['act'] for r in L).items()))
for r in sorted(L,key=lambda r:(r['act'],r['day'])): e=r['end']; print(f"  act {r['act']} day {r['day']:2} {e['tier']:7} {e['name']:24} came with {e['hpIn']:3} of {e['maxHp']}")
F=[(r,f) for r in R for f in r['fights']]; C=collections.defaultdict(set); [C[f['name']].add(f['case']) for r,f in F]; nm=lambda f:f['name']+(' ('+f['case']+')' if len(C[f['name']])>1 else ''); took=lambda f:f['hpIn']-max(0,f['hpOut']) if f['won'] else f['hpIn']
for a in(1,2,3):
    for t in('normal','elite','boss'):
        X=[f for r,f in F if f['act']==a and f['tier']==t]
        if X: print(f"act {a} {t:7} {len(X):3} fights, take {m([took(f) for f in X]):5.1f}, {m([f['turns'] for f in X]):.1f} turns, ended {sum(not f['won'] for f in X)}, come with {m([f['hpIn'] for f in X]):.0f}")
        if a>1 or t=='boss':
            N=collections.defaultdict(list)
            for f in X: N[nm(f)].append(f)
            for n,V in sorted(N.items(),key=lambda x:-m([took(f) for f in x[1]])): print(f"      {n:36} {len(V):2} met, takes {m([took(f) for f in V]):5.1f}, {m([f['turns'] for f in V]):.1f} turns, ended {sum(not f['won'] for f in V)}")
if len(sys.argv)>2:
    with open(sys.argv[2],'w') as o:
        n=0
        for r in R:
            first=next((f for f in r['fights'] if f['act']==3),None); last=[f for f in r['fights'] if f['act']==3 and f['tier']=='boss']
            for door,f in ([('act 3',first)] if first else [])+[('last fight',f) for f in last]:
                o.write(json.dumps(dict(seed=r['seed'],difficulty=r['difficulty'],commit=r['commit'][:9],door=door,day=f['day'],case=f['case'],hp=f['hpIn'],maxHp=f['maxHp'],gold=f['held']['gold'],relics=f['held']['relics'],deck=f['held']['deck'],won=f['won'],hpOut=max(0,f['hpOut']),turns=f['turns']))+'\n'); n+=1
    print(n,'boards')
