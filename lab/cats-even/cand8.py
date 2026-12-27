src=open('cand3.py').read().split("best=score(parts,cur)")[0]; exec(src)
print('Shadow variants, others as Y1 (score, +, -, Hard v Couch Naptime Snack Greg Denial | Regular the same)')
d='Shadow Cats'; rest=[sum(p[e] for e in D if e!=d)+s.base for s,p in zip(sides,parts)]; out=[]
for x in variants(d,2):
    L={**cur,d:x}
    if not ok(L) or len(x&SN)<int(os.environ.get('MIN','8')): continue
    t=0; m=[]
    for s,r in zip(sides,rest):
        z=1/(1+np.exp(-(r+s.part(d,delta(d,x),{})))); off=abs(z-.5); t+=s.weight*(off.max(1).mean()+.3*off.mean()); m.append([round(100*(v if sg>0 else 1-v)) for (i,sg,e) in s.idx[d] for v in [z[:,i].mean()]])
    w=set(G.BEFORE[d].split()); out.append((round(t+.003*len(x-w),4),sorted(x-w),sorted(w-x),m))
out.sort(key=lambda y:y[0]); print(*out[:28],sep='\n')
