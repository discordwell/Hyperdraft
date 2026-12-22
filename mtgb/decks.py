"""decks.py pattern... : wins of each deck and of each pairing, whoever played (both seats' bots alternate)"""
import json,sys,glob,collections
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_green":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
W=collections.defaultdict(lambda:[0,0]); D=collections.defaultdict(lambda:[0,0]); n=first=0; by=collections.Counter(); T=[]
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if not l.startswith('{"k"'): continue
            r=json.loads(l)
            if r['win'] is None: continue
            a,b=sh(r["a"]),sh(r["b"]); w,l=((a,b),(b,a))[r["win"]]; n+=1; first+=r['win']==0; by[r['by']]+=1; T.append(r['turns'])
            W[w,l][0]+=1; W[l,w][1]+=1; D[w][0]+=1; D[l][1]+=1
T.sort(); print(n,'matches; first seat',first,dict(by),'turns median',T[n//2],'p90',T[n*9//10])
names=sorted(D,key=lambda d:-D[d][0]/sum(D[d]))
print("        "+" ".join(f"{x:>6}" for x in names))
for x in names: print(f"  {x:6}"+" ".join(f"{W[x,m][0]:>3}-{W[x,m][1]:<2}" if x!=m else "   -  " for m in names),"  total",D[x],round(100*D[x][0]/sum(D[x])))
