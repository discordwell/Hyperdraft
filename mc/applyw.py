import json,math,sys,re,pprint; sys.path.insert(0,'~/wt/minecraft')
import src.ai.minecraft.bot as B
gain=float(sys.argv[1]); T=[json.load(open(f)) for f in sys.argv[2:]]
def new(g,k,v):
    m=sum(t.get(json.dumps([g,k]),0) for t in T)/len(T); m*=gain if abs(m)>.12 else 1
    return round((v or .1)*math.exp(m),2)
W={k:new("W",k,v) for k,v in B.W.items()}; K={k:new("KEY",k,v) for k,v in B.KEY.items()}; S={k:new("SPECIAL",k,v) for k,v in B.SPECIAL.items()}; M=tuple(new("MAT",i,v) for i,v in enumerate(B.MAT))
def block(name,d):
    out,line=[f"{name} = {{"],"   "
    for k,v in d.items():
        item=f' "{k}": {v},'
        if len(line)+len(item)>126: out.append(line); line="   "
        line+=item
    return "\n".join(out+[line,"}"])+"\n"
p='~/wt/minecraft/src/ai/minecraft/bot.py'; s=open(p).read()
s=re.sub(r'(?ms)^W = \{.*?\n?\}\n',lambda m:block("W",W),s,1); s=re.sub(r'(?ms)^KEY = \{.*?\}\n',lambda m:block("KEY",K),s,1); s=re.sub(r'(?ms)^SPECIAL = \{.*?\}\n',lambda m:block("SPECIAL",S),s,1)
s=re.sub(r'(?m)^MAT = \([^)]*\)',"MAT = "+repr(M),s,1); open(p,'w').write(s)
