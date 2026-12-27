import glob,re,collections
P=collections.defaultdict(lambda:[0,0.0]); tot=collections.Counter()
for f in glob.glob('~/lab/scp21/cc/out/new-*.txt'):
    side=f.split('new-')[1][0]; spec=None; k=0
    for l in open(f):
        if "guards' share" in l: spec=k; k+=1; continue
        m=re.match(r'   (\w+)\s+graves (\d+) redrite (\d+) wreckers (\d+) serpent (\d+)',l)
        if m:
            for c,v in zip(('graves','redrite','wreckers','serpent'),m.groups()[1:]):
                q=P[m[1],c,side,spec]; q[0]+=8; q[1]+=8*int(v)/100
        if l.startswith('SIDE'): break
    if k: tot[side]+=128
print(dict(tot))
gs=('corridor','blackfiles','nightshift','secondchance'); cs=('graves','redrite','wreckers','serpent')
def s(g,c,side,k): n,w=P[g,c,side,k]; return 100*w/max(1,n)
print('new share against the former, both seats together (guards seat / thieves seat)')
for g in gs: print(f'{g:13}',*(f"{c} {(s(g,c,'G',1)+100-s(g,c,'T',1))/2:3.0f} ({s(g,c,'G',1):.0f}/{100-s(g,c,'T',1):.0f})" for c in cs))
print("guards' share, former against former (baseline)")
for g in gs: print(f'{g:13}',*(f"{c} {(s(g,c,'G',0)+s(g,c,'T',0))/2:3.0f}" for c in cs))
for side in 'GT':
    b=sum(P[g,c,side,0][1] for g in gs for c in cs); a=sum(P[g,c,side,1][1] for g in gs for c in cs); n=sum(P[g,c,side,1][0] for g in gs for c in cs); print(side,'guards share former',round(100*b/max(n,1),1),'new',round(100*a/max(n,1),1),'of',n)
