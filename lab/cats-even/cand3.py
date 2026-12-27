import itertools
src=open('cand2.py').read().split("if __name__=='__main__':")[0]; exec(src)
W=float(os.environ.get('W','.6')); sides=[Side(f,T,1),Side(g,T2,W)]
def lists(q): return {d:frozenset(c for c in G.CATS if G.DECKS[d].get(c,0)+q['decks'].get(d,{}).get(c,0)>0) for d in D}
def delta(d,x): return {c:(c in x)-G.DECKS[d].get(c,0) for c in set(x)|set(G.DECKS[d]) if (c in x)!=bool(G.DECKS[d].get(c,0))}
INS={d:set(G.IN[d])|set(G.DECKS[d]) for d in D}; keep={d:set(G.SOUL[d].split()) for d in D}; keep['Shadow Cats'].add('knives')
SN=set('unobserved inkblot twin knives dinners pancake delilah burglar whispertoes shadowloaf'.split())
known={(k[1],k[2]) for k in f.names if k[0]=='all'}
def variants(d,k):
    was=frozenset(G.BEFORE[d].split()); yield was
    outs=[c for c in was if c not in keep[d] and (d,c) in known]; ins=[c for c in G.CATS if c not in was and (d,c) in known and (c in G.IN[d] or c in G.DECKS[d])]
    for n in range(1,k+1):
        for o in itertools.combinations(outs,n):
            for i in itertools.combinations(ins,n): yield was-set(o)|set(i)
def ok(L):
    n={c:sum(c in x for x in L.values()) for c in G.CATS}; return min(n.values())>=1 and max(n.values())<=4
import random
cur=lists(json.load(open(os.environ.get('FROM','W0.4.json')))); parts=[{d:s.part(d,delta(d,cur[d]),{}) for d in D} for s in sides]
PR=float(os.environ.get('PR','.003'))
def score(ps,L): return sum(s.score(p) for s,p in zip(sides,ps))+PR*sum(len(L[d]-set(G.BEFORE[d].split())) for d in D)
best=score(parts,cur); print('start',round(best,4))
for turn in range(4):
    moved=False
    for d in random.sample(D,len(D)):
        rest=[sum(p[e] for e in D if e!=d)+s.base for s,p in zip(sides,parts)]; out=[]
        for x in variants(d,2):
            L={**cur,d:x}
            if not ok(L) or d=='Shadow Cats' and len(x&SN)<8: continue
            t=PR*sum(len(L[e]-set(G.BEFORE[e].split())) for e in D)
            for s,r in zip(sides,rest):
                off=abs(1/(1+np.exp(-(r+s.part(d,delta(d,x),{}))))-.5); t+=s.weight*(off.max(1).mean()+.3*off.mean())
            out.append((t,sorted(x-cur[d]),sorted(cur[d]-x),x))
        out.sort(key=lambda y:y[0])
        if os.environ.get('TOP') and turn==0: print(d,*[(round(y[0],4),y[1],y[2]) for y in out[:8]],sep='\n   ')
        if out[0][0]<best-1e-6: best,x=out[0][0],out[0][3]; print(turn,d,'+',out[0][1],'-',out[0][2],round(best,4),flush=True); cur[d]=x; parts=[{**p,d:s.part(d,delta(d,x),{})} for s,p in zip(sides,parts)]; moved=True
    if not moved: break
q=dict(decks={d:delta(d,cur[d]) for d in D if delta(d,cur[d])},numbers={}); show(q); json.dump(q,open(os.environ.get('TO','X.json'),'w'))
