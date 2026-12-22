import json,math,sys,glob; sys.path.insert(0,'~/wt/minecraft')
import src.ai.minecraft.bot as B
fs=[f for f in sys.argv[1:] if not f.startswith("--")]; T=[json.load(open(f)) for f in fs]
base={("W",k):v for k,v in B.W.items()}|{("KEY",k):v for k,v in B.KEY.items()}|{("SPECIAL",k):v for k,v in B.SPECIAL.items()}|{("MAT",i):v for i,v in enumerate(B.MAT)}
for k,v in sorted(base.items(),key=lambda x:-abs(sum(t.get(json.dumps(list(x[0])),0) for t in T))):
    xs=[t.get(json.dumps(list(k)),0) for t in T]; m=sum(xs)/len(xs)
    print(f"{k[0]}.{k[1]:<32} {v or .1:7.2f} -> {(v or .1)*math.exp(m):7.2f}   "+" ".join(f"{x:+.2f}" for x in xs)) if isinstance(k[1],str) else print(k,v,"->",round(v*math.exp(m),2),[round(x,2) for x in xs])
