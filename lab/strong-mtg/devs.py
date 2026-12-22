"""devs.py RECORD...: what each match gave away by plays below the first line, in points of the shares told."""
import json,sys,re
def text(l):
    c=l["message"]["content"][0].get("content",""); return c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
for f in sys.argv[1:]:
    lines=[]; lost=[]; unk=0; n=0
    for l in open(f):
        try: l=json.loads(l)
        except Exception: continue
        if l["type"]=="user":
            t=text(l); lines=[(float(p) if p else None, m.split(", ")) for p,m in re.findall(r"^\d\.(?: WINS (\d+)% of \d+ \([^)]*\))?[^\n]*\n   as moves: ([^\n]*)",t,re.M)]
        elif l["type"]=="assistant":
            for c in l["message"]["content"]:
                if c["type"]=="tool_use" and c["name"].endswith("play") and lines and "moves" in c["input"]:
                    mv=c["input"]["moves"]; mv=mv if isinstance(mv,list) else [mv]; n+=1
                    hit=next((p for p,m in lines if m[:len(mv)]==mv or mv[:len(m)]==m or set(m)-{"go:end"}==set(mv)-{"go:end"}),"no")
                    if hit=="no": unk+=1
                    elif hit is not None and lines[0][0] is not None and lines[0][0]>hit: lost.append(lines[0][0]-hit)
    print(f.split("/")[-1][:14],"plays",n,"below the first",len(lost),"points",sum(lost),"lines of its own",unk)
