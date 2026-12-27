"""read.py TRIES [NAME...] : the guards' share a pairing for each change, and the same deals against '-' (paired). Reads out/bits."""
import glob,sys,collections,math
tries=sys.argv[1]; names=sys.argv[2:]
D=collections.defaultdict(dict)
for f in glob.glob('~/lab/scp21/cc/out/bits/*.txt'):
    if names and not any(f.split('/')[-1].startswith(n) for n in names): continue
    for l in open(f):
        a=l.split()
        if a[:1]==['BITS'] and a[2]==tries: D[a[1]][a[3],a[4],a[5]]=a[6]
S='corridor blackfiles nightshift secondchance'.split(); C='graves redrite wreckers serpent'.split()
base=D.get('-',{})
def cell(d,s,c):
    b=[(x=='1',(base[k][i]=='1') if k in base and i<len(base[k]) else None) for k,v in d.items() if k[:2]==(s,c) for i,x in enumerate(v) if x!='?' and (k not in base or base[k][i]!='?')]
    if not b: return None
    n=len(b); w=100*sum(x for x,_ in b)/n; p=[x-y for x,y in b if y is not None]
    m=sum(p)/len(p) if p else 0; sd=math.sqrt(max(1e-9,sum((q-m)**2 for q in p)/len(p)/len(p))) if p else 0
    return n,w,100*m,196*sd
for v,d in D.items():
    print(v); al=[]
    for s in S:
        r=[]
        for c in C:
            z=cell(d,s,c)
            if z: r.append(f'{c} {z[1]:3.0f} ({z[2]:+.0f}±{z[3]:.0f}) n{z[0]}'); al.append(z)
        if r: print('   ',f'{s:13}','  '.join(r))
    if v!='-' and al: print(f"    all {sum(z[1] for z in al)/len(al):.1f} ({sum(z[2] for z in al)/len(al):+.1f} ± {math.sqrt(sum(z[3]**2 for z in al))/len(al):.1f})")
