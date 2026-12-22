import sys, json, inspect, re
sys.path.insert(0,"~/wt/mtg")
from src.cards import ALL_CARDS
M=json.load(open("/tmp/mtg/scry/mine.json"))
out=open("/tmp/mtg/scry/src.txt","w"); seen=set()
def helpers(f, depth):
    src=inspect.getsource(f); g=f.__globals__; hs=[]
    for n in sorted(set(re.findall(r"\b(_\w+)\(",src))):
        h=g.get(n)
        if inspect.isfunction(h) and h.__module__.startswith("src.cards") and not h.__module__.endswith("interceptor_helpers") and h not in seen: seen.add(h); hs.append(h)
    return src,hs
for n,m in M.items():
    c=ALL_CARDS[n]
    fs=[f for f in (c.setup_interceptors,c.resolve,getattr(c,"setup_in_graveyard",None)) if f]
    out.write(f"\n######## {n} {m['cost']} {m['p']}/{m['t']}\n# {(c.text or '')}\n# kw={sorted(c.characteristics.keywords)} req={getattr(c,'target_requirements',None)}\n")
    for f in fs:
        try:
            src,hs=helpers(f,0); out.write(src+"\n")
            for h in hs:
                out.write("## helper\n"+inspect.getsource(h)+"\n")
        except Exception as e: out.write(f"# no source {f} {e}\n")
