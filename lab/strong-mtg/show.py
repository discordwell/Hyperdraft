"""show.py RECORD TURN...: what the guest was told at its main phases of those turns, short: the board and the lines."""
import json,sys,re
def text(l):
    c=l["message"]["content"][0].get("content",""); return c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
T=set(map(int,sys.argv[2:]))
for l in open(sys.argv[1]):
    l=json.loads(l)
    if l["type"]=="user":
        t=text(l); m=re.search(r"^Turn (\d+), ",t,re.M)
        if m and int(m[1]) in T:
            t=re.sub(r"YOUR MOVE[\s\S]*?(?=Lines weighed)","",t); t=re.sub(r"What these cards say:[\s\S]*?(?=Lines weighed)","",t); print(t[:3800]); print("-----")
    elif l["type"]=="assistant":
        for c in l["message"]["content"]:
            if c["type"]=="tool_use": last=c["input"].get("moves")
