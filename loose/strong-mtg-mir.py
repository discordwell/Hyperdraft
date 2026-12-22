import json,math
w=json.load(open('~/wt/strong-mtg/src/ai/mtg/judge.json'))
def s(z): return 1/(1+math.exp(-max(-30,min(30,z))))
M=[json.loads(l) for l in open('/tmp/strong-mtg-m.jsonl')]
R=[(f,seat==m["won"]) for m in M if m["decks"][0]==m["decks"][1] for _,seat,f in m["rows"]]
def ll(p): return sum(-math.log(max(.01,min(.99,p(f) if y else 1-p(f)))) for f,y in R)/len(R), sum((p(f)>.5)==y for f,y in R)/len(R)
print(len(R),"mirror positions")
print("learned",ll(lambda f:s(sum(w.get(k,0)*x for k,x in f.items()))))
for S in (.6,1,1.4,2): print("worth",S,ll(lambda f:s(S*f.get("worth",0)+1.2*f.get("kill",0))))
print("no cards",ll(lambda f:s(sum(w.get(k,0)*x for k,x in f.items() if ":" not in k))))
