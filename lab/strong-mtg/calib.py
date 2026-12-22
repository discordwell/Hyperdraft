"""calib.py RECORD...: what the first line was said to win against who won, by the raw share."""
import json,sys,re,collections
won={}
for l in open('$LEAD/reports/strong/series-mtg/series.jsonl'):
    r=json.loads(l); won[r["match"]]=r["won"]
B=collections.defaultdict(list); G=collections.defaultdict(list)
for f in sys.argv[1:]:
    m=f.split("-")[-1].split(".")[0]
    if m not in won: continue
    for l in open(f):
        try: l=json.loads(l)
        except Exception: continue
        if l["type"]!="user": continue
        c=l["message"]["content"][0]; c=c.get("content",""); t=c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
        a=re.search(r"1\. WINS (\d+)% of (\d+)",t); 
        if a: B[int(a[1])//10].append((won[m],m)); 
        h=re.search(r"You: (-?\d+) life.*\n(?:.*\n)*?They: (-?\d+) life",t)
        if a and h: G["ahead" if int(h[1])-int(h[2])>5 else "behind" if int(h[1])-int(h[2])<-5 else "level"].append((int(a[1]),won[m]))
for k in sorted(B): v=B[k]; print(f"{10*k}-{10*k+9}%: won {100*sum(x for x,_ in v)/len(v):.0f}% of {len(v)} positions in {len({m for _,m in v})} matches")
for k,v in G.items(): print(k, f"said {sum(a for a,_ in v)/len(v):.0f}% won {100*sum(b for _,b in v)/len(v):.0f}% of {len(v)}")
