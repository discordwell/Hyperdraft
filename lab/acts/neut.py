import json,os,math,sys
from collections import defaultdict
H=os.path.expanduser('~/lab/nine-even/out/')
for lv,fs in (('hard',['h0.jsonl','lc1.jsonl']),('regular',['r0.jsonl','rc1.jsonl','rc2.jsonl','rn1.jsonl','rp1.jsonl'])):
    W=defaultdict(lambda:[0,0]); B=defaultdict(lambda:[0,0]); S=defaultdict(lambda:[0,0]); SB=defaultdict(lambda:[0,0]); U=defaultdict(lambda:[0,0])
    for f in fs:
        for l in open(H+f):
            r=json.loads(l)
            if r['w'] not in(0,1): continue
            for s in (0,1):
                d=((r['a'],r['b'])[s],r['first']==s); x=r['w']==s; B[d][0]+=x; B[d][1]+=1
                for c in set(r['keep'][s]): W[d,c][0]+=x; W[d,c][1]+=1; U[c][0]+=1; U[c][1]+=c in r['used'][s]
    E=defaultdict(list)
    for (d,c),(a,n) in W.items():
        b,m=B[d]
        if n<8 or m-n<8: continue
        p=a/n; q=(b-a)/(m-n); v=max(p*(1-p),.05)/n+q*(1-q)/(m-n); E[c].append((p-q,v,n,d))
    out=[]
    for c,L in E.items():
        w=sum(1/v for _,v,_,_ in L); m=sum(x/v for x,v,_,_ in L)/w; n=sum(k for _,_,k,_ in L)
        decks={d[0] for *_,d in L}; out.append((m,1/math.sqrt(w),c,n,len(decks),f'{100*U[c][1]/U[c][0]:.0f}'))
        S[c]=(m,1/math.sqrt(w))
    out=[z for z in out if z[3]>=60]; out.sort(reverse=True)
    print(lv); 
    for m,se,c,n,k,u in out[:16]+out[-6:]: print(f'  {c:18} first hand {100*m:+5.1f} +-{200*se:.1f} of {n} in {k} decks, used {u}%')
    for c in ('stone_breaker','smoke_drinker','hearth_keeper'):
        print('  ',c,{('first' if f else 'second'):f'{100*sum(x/v for x,v,_,d in E[c] if d[1]==f)/sum(1/v for x,v,_,d in E[c] if d[1]==f):+.1f} +-{200/math.sqrt(sum(1/v for x,v,_,d in E[c] if d[1]==f)):.1f}' for f in (True,False)}, sorted([(d[0],d[1],f'{100*x:+.0f}',n) for x,v,n,d in E[c] if n>=40],key=lambda z:z[0]))
