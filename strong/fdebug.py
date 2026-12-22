import sys; sys.argv=['x']; exec(open('/tmp/strong/foresee.py').read().split("if __name__=='__main__'")[0])
for seed in (0,1):
    p=R.Pod(R.deal_packs(seed,CUBE,colour_of),[Drafter(f'{seed} {n}',eye=HARD) for n in ('Ada','Bruno','Cleo')]); f=Fore(seed); 
    for k in range(21):
        first=f.d.choose(p.pack,min(p.take,len(p.pack)),p.part,p.number)
        if k in (0,2,5,8,12,16) :
            top=f.top(p); cs=[tuple(c) for c in combinations(top,2)][:12]; rng=random.Random(1); ws=[world(p,f.seen,f.picks,rng) for _ in range(40)]
            v={c:[lead(p,f.d,w,c,1.0) for w in ws] for c in cs}; m={c:S.mean(x) for c,x in v.items()}; g=tuple(first); own=[lead(p,f.d,w,g,1.0) for w in ws]
            print('seed',seed,'pick',k,'greedy %.2f sd %.2f'%(S.mean(own),S.stdev(own)),'|',' '.join(f"{c[0][:9]}+{c[1][:9]} {m[c]-S.mean(own):+.2f}~{S.stdev([a-b for a,b in zip(v[c],own)])/40**.5:.2f}" for c in sorted(cs,key=lambda c:-m[c])[:4]), '| greedy is',[x[:12] for x in first],[round(RATINGS[x],1) for x in first])
        f.seen.append(list(p.pack)); f.picks.append(first); p.pick(first); [f.d.take(c) for c in first]
    print('ended', best_deck(p.pool)[2]-S.mean(best_deck(o.pool)[2] for o in p.others))
