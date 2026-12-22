"""fit.py [-p] FILE... (names under /tmp/mtgb/f): deck strength and first seat fitted together (penalised), raw counts of every pairing, cards."""
import json,sys,math,collections
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
def load(names):
    out=[]
    for p in names:
        for l in open(f'/tmp/mtgb/f/{p}.jsonl'):
            r=json.loads(l)
            if 'crash' in r: print('CRASH',r['a'],r['b'],r['seed'],r['crash'][-300:]); continue
            if r['bad']: print('BAD',r['a'],r['b'],r['seed'],r['bad'])
            r['a'],r['b']=sh(r['a']),sh(r['b']); out.append(r)
    return out
def fit(R,pr=1.0):
    s={d:0.0 for d in N.values()}; f=0.0; R=[r for r in R if r['win'] is not None and r['a']!=r['b']]
    for it in range(1500):
        g={d:-s[d]/pr for d in s}; gf=0; 
        for r in R:
            p=1/(1+math.exp(-(s[r['a']]-s[r['b']]+f))); e=(r['win']==0)-p; g[r['a']]+=e; g[r['b']]-=e; gf+=e
        st=3/(len(R)+20)
        for d in s: s[d]+=st*g[d]
        f+=st*gf
    return s,f
def table(R):
    W=collections.Counter()
    for r in R:
        if r['win'] is None: continue
        w,l=(r['a'],r['b']) if r['win']==0 else (r['b'],r['a']); W[w,l]+=1
    return W
if __name__=='__main__':
    R=load(sys.argv[1:]); s,f=fit(R); W=table(R); sg=lambda x:1/(1+math.exp(-x)); m=lambda x:100*(sg(x+f)+sg(x-f))/2
    ds=sorted(s,key=lambda d:-s[d]); T=sorted(r['turns'] for r in R); fw=[r for r in R if r['win'] is not None]
    print(len(R),'matches; first seat',round(100*sum(r['win']==0 for r in fw)/len(fw)),'(fit %d)'%(100*sg(f)),'turns',T[len(T)//2],T[len(T)*9//10],'cpu',round(sum(r['cpu'] for r in R)/len(R),1),collections.Counter(r['by'] for r in R),'no winner',len(R)-len(fw))
    print('fit   '+''.join(f'{d:>12}' for d in ds))
    for d in ds:
        n=sum(W[d,o]+W[o,d] for o in ds); w=sum(W[d,o] for o in ds)
        print(f'{d:6}'+''.join('       -    ' if o==d else f'{W[d,o]:>4}/{W[d,o]+W[o,d]:<3}({m(s[d]-s[o]):2.0f})' for o in ds),f'  {w}/{n} = {100*w/max(n,1):.0f}   fit over all {sum(m(s[d]-s[o]) for o in ds if o!=d)/7:.0f}')
