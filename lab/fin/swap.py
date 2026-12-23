# swap.py <port> <tables> : from matches the bot won, the same match seen from the bot's seat, as it stood at the beginning of the turn that won it
import json,sys,glob,os,secrets,urllib.request
port,T=sys.argv[1:3]; get=lambda i: json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/api/table/{i}?since=0"))
out=0
for f in sorted(glob.glob(f"{T}/*.json"),key=os.path.getmtime,reverse=True):
    d=json.load(open(f)); i=d["id"]
    if len(d["log"])<30: continue
    try: p=get(i)
    except Exception as e: continue
    if not p.get("over") : continue
    st=p["steps"]; last=st[-1]["board"]; mine_end=[k for k,m in enumerate(d["log"]) if json.loads(m)[0]=="end"]
    # the loser's last "end": the last end after which the winner moved until the match was over
    for k in reversed(mine_end):
        new=secrets.token_hex(8); e={"id":new,"setup":dict(d["setup"]),"guest":None,"over":False}; e["log"]=d["log"][:k+1]; (p["over"]["won"] is False) and e["setup"].update(you=1-d["setup"]["you"])
        json.dump(e,open(f"{T}/{new}.json","w"),separators=(",",":"))
        try: q=get(new)
        except Exception as x: print("no",x, getattr(x,"read",lambda:b"")()[:300], k, d["setup"]); break
        b=q["steps"][-1]["board"] if q["steps"] else None
        if b and q["turn"]=="you" and b["active"]=="you" and not q.get("over"):
            print(new,"day",b["turn"],"mine",b["you"]["capital"],len(b["you"]["floor"]),"theirs",b["foe"]["capital"],len(b["foe"]["floor"]),d["setup"]["decks"],"force",sum(b["cards"][c]["attack"] for c in b["you"]["floor"])); out+=1; break
    if out>7: break
