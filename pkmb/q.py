"""q.py: facts for the guides. from q import *; R = rows(files) -> one dict a side with timeline"""
import json,glob
from collections import Counter,defaultdict
def load(pat): return [json.loads(l) for f in sorted(glob.glob(pat)) for l in open(f)]
def sides(M):
    for m in M:
        for s in (0,1):
            yield m,s,m["d"][s],m["d"][1-s],(.5 if m["w"] is None else float(m["w"]==s))
def rate(v):
    v=list(v); return f"{100*sum(v)/len(v):.0f} of {len(v)}" if v else "-"
def turns(m,s):
    """own turns: list of (own number, state, events)"""
    out=[]; cur=None; n=[0,0]
    for e in m["log"]:
        if e[0]=="turn":
            n[e[2]]+=1; cur={"n":n[e[2]],"who":e[2],"hand":e[3],"mine":e[4],"theirs":e[5],"prizes":e[6],"stadium":e[7],"deck":e[8],"ev":[]}
            out.append(cur)
        elif cur is not None: cur["ev"].append(e)
    return out
