"""bt.py pattern... : each deck's strength, the first seat's and Hard's advantage, fitted together (logistic); then what a deck
wins against the field with the seats even and equal bots, and the pairings worse than 60 to 40."""
import json,sys,glob,math,collections
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
R=[]
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if l.startswith('{"k"'):
                r=json.loads(l)
                if r['win'] is None: continue
                h=(r['A'].startswith('hard') or r['A']=='oldhard')-(r['B'].startswith('hard') or r['B']=='oldhard')
                R.append((sh(r['a']),sh(r['b']),h,r['win']==0))
s={d:0.0 for d in N.values()}; first=hard=0.0; pr=4.0
for it in range(3000):
    g={d:-s[d]/pr*4 for d in s}; gf=gh=0
    for a,b,h,w in R:
        p=1/(1+math.exp(-(s[a]-s[b]+first+hard*h))); e=w-p
        g[a]+=e; g[b]-=e; gf+=e; gh+=e*h
    st=4/len(R)
    for d in s: s[d]+=st*g[d]
    first+=st*gf; hard+=st*gh
sg=lambda x:1/(1+math.exp(-x)); ds=sorted(s,key=lambda d:-s[d])
seat=collections.Counter(); 
for a,b,h,w in R: seat[a,'1st']+=1; seat[b,'2nd']+=1
print(len(R),'matches; first seat wins',round(100*sg(first)),'; Hard against Regular',round(100*sg(hard)),'(even decks, even seats)')
f2=lambda x:(sg(x+first)+sg(x-first))/2
for d in ds: print(f"  {d:6} {100*sum(f2(s[d]-s[o]) for o in ds if o!=d)/7:4.0f}%   sat first {seat[d,'1st']} second {seat[d,'2nd']}  "+' '.join(f"{o}:{100*f2(s[d]-s[o]):.0f}" for o in ds if o!=d))
