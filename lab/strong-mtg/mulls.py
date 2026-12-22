import json,sys,re
def text(l):
    c=l["message"]["content"][0].get("content",""); return c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
for f in sys.argv[1:]:
    prev=""
    for l in open(f):
        try: l=json.loads(l)
        except Exception: continue
        if l["type"]=="user": prev=text(l)
        elif l["type"]=="assistant":
            for c in l["message"]["content"]:
                if c["type"]=="tool_use" and c["name"].endswith("play") and any(m in ("mulligan","keep") for m in c["input"].get("moves",[])):
                    h=re.search(r" Your hand:\n((?:  .*\n)+)",prev); w=re.findall(r"^\d\. WINS (\d+% of \d+)[^\n]*?\) ([^\n]*)",prev,re.M)
                    seat=re.search(r"You (?:play|go) (first|second)|on the play|on the draw",prev)
                    hand=[re.sub(r"^\s*\[\w+\] ","",x) for x in h[1].strip().split("\n")] if h else prev[:200]
                    lands=sum(" land" in x for x in hand)
                    print(f.split("/")[-1][10:14],c["input"]["moves"],"lands",lands,"|",w,"|",[x for x in hand])
