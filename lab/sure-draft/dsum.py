import sys,json,glob
R=[json.loads(l) for f in glob.glob(sys.argv[1]+"/?") for l in open(f) if l.startswith("{")]; r=[x for x in R if "t" in x]; S=[x for x in r if x["sure"]]; M=[x for x in S if not x["won"]]
print("matches",sum("done" in x for x in R),"turns",len(r),"sure",len(S),"won",sum(x["won"] for x in S),"missed",len(M),"won with no sure win",sum(x["won"] and not x["sure"] for x in r),"judge ran dry",sum(x["dry"] for x in r),"sec max",max(x["sec"] for x in r))
by={}
for x in S: b=by.setdefault(len(x["line"]),[0,0]); b[0]+=1; b[1]+=x["won"]
print("by moves",dict(sorted(by.items())))
d=[x for x in r if x.get("dead")]; print("ended dead",len(d),"averted",sum(x["averted"] for x in d),"of those lost the next turn",sum(x["averted"] and x["lost"] for x in d))
v=[x for x in r if x.get("averted")]; print("visible deaths that a line averts",len(v),"averted in the match",sum(not x["dead"] for x in v))
if "-v" in sys.argv:
    for x in M: print("MISSED",x["k"],x["t"],x["line"])
    for x in d:
        if x["averted"]: print("DEATH",x["k"],x["t"],"lost" if x["lost"] else "lived",x["way"])
