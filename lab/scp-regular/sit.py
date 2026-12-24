"""sit.py PORT new DECK FOE SEED | sit.py PORT ID [words of a move]... : sits at the page's own server as a person.
Each argument is the start of a move's label ("Lay The Vending Machine in cell 1"); what cannot be done stops the list. Prints what happened and what may be done."""
import json,sys,time,urllib.request
port,what,*rest=sys.argv[1:]
B=f"http://127.0.0.1:{port}/api/table"
def call(path,body=None):
    r=urllib.request.Request(B+path,None if body is None else json.dumps(body).encode(),{"Content-Type":"application/json"})
    return json.load(urllib.request.urlopen(r,timeout=60))
last=-1
if what=='new':
    p=call("",{"game":"scp","level":"regular","seed":int(rest[2]),"deck":rest[0],"foe_deck":rest[1]}); i=p["id"]; rest=[]; print("ID",i)
else:
    i=what; p=call(f"/{i}?since=100000"); last=p["last"]
def ready(since):
    global last
    for _ in range(600):
        p=call(f"/{i}?since={since}")
        if p.get("over") or (p["turn"]=="you" and p["moves"]): return p
        time.sleep(.15)
    raise SystemExit("no turn")
def told(p):
    global last
    for st in p["steps"]:
        if st.get("n",0)>last or True:
            w=st.get("say") or st.get("text") or st.get("label") or st.get("title")
            print("   ",st.get("n"),st.get("who") or st.get("by") or '',w or {k:v for k,v in st.items() if k!='board'})
    last=p["last"]
p=ready(last if what!='new' else -1)
if what=='new': print(json.dumps({k:(v if k!='board' else '...') for k,v in p["steps"][-1].items()})[:1500]); print(list(p)); print(json.dumps(p["steps"][-1]["board"])[:3500])
told(p)
for words in rest:
    if p.get("over"): break
    m=[x for x in p["moves"] if not x["why_not"] and x["label"].lower().replace("the ","").startswith(words.lower().replace("the ",""))]
    if not m:
        no=[x for x in p["moves"] if x["why_not"] and x["label"].lower().replace("the ","").startswith(words.lower().replace("the ",""))]
        print("CANNOT",words,[x["why_not"] for x in no][:2]); break
    at=p["last"]; call(f"/{i}/move",{"move":m[0]["id"],"at":at}); print(">>",m[0]["label"]); p=ready(at); told(p)
if p.get("over"): print("OVER",p["over"])
q=call(f"/{i}?since=-1"); b=q["steps"][-1]["board"] if q["steps"] else None
if b:
    n=lambda c: b["cards"][c].get("name","?")+(f"({b['cards'][c].get('kind')} need {b['cards'][c].get('need')} worth {b['cards'][c].get('worth')} door {b['cards'][c].get('door')} str {b['cards'][c].get('strength')} cost {b['cards'][c].get('cost')})" if 'name' in b["cards"][c] else '')
    print("turn",b["turn"],"score",b.get("score"),"you",{k:v for k,v in b["you"].items() if k not in('hand','table')},"foe",{k:v for k,v in b["foe"].items() if k not in('hand','table')} if 'foe' in b else '')
    print(" hand:"," | ".join(n(c) for c in b["you"]["hand"]))
    for c in b["cells"]: print("  cell",c["place"],"heat",c["heat"],n(c["card"]) if c["card"] else '-',"doors",[n(d)+('[shut]' if b['cards'][d].get('shut') else '') for d in c["doors"]])
if not p.get("over") and not any(x['label']=='Gain 2 money' for x in p['moves']): print("CAN",sorted({x["label"] for x in p["moves"] if not x["why_not"]}))
