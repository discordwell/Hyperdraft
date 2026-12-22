"""brief.py RECORD...: each move of a visiting AI on one line: turn, life, what the first two lines were said to win, what it played, and whether that was the first."""
import json,sys,re
for f in sys.argv[1:]:
    print("=====",f.split("/")[-1]); last=""; n=dev=0
    for l in open(f):
        try: r=json.loads(l)
        except: continue
        m=r.get("message") or {}
        for c in (m.get("content") or []) if isinstance(m.get("content"),list) else []:
            if c.get("type")=="tool_use":
                a=c["input"]; name=c["name"].split("__")[-1]
                if name in("play","think","try_moves"):
                    lines=re.findall(r"(\d)\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\)| WINS THIS TURN[^:]*:)? ?(?:YOUR LINE )?(.*)\n   as moves: (.*)",last)
                    t=re.search(r"Turn (\d+), (your|their) turn, ([^.]*)\.",last); life=re.search(r"You: (-?\d+) life, (\d+).*?They: (-?\d+) life, (\d+)",last,re.S)
                    mv=a.get("moves") or a.get("lines"); said=", ".join(mv) if mv and isinstance(mv[0],str) else str(mv)
                    first=lines[0][5].strip() if lines else ""; same=first==said; n+=1; dev+=not same and bool(lines)
                    if t: print(f"T{t[1]} {t[2][:2]} {t[3][:12]:12} {life[1]+'/'+life[2]+' v '+life[3]+'/'+life[4] if life else ''} | "+" ; ".join(f"{x[1]}%/{x[2]}" for x in lines)+f" | {'=' if same else '!!'} {name} {said[:150]}"+("" if same else f"   <first: {first[:140]}>"))
                    else: print("   ",name,said[:200], "" if not lines else "<first: "+first[:100]+">")
            if c.get("type")=="tool_result":
                x=c["content"]; last=x if isinstance(x,str) else "".join(y.get("text","") for y in x)
                for s in re.findall(r"Stopped: .*|Nothing is played yet.*",last): print("      ",s[:260])
                if "The match is over" in last: print("  ",re.search(r"The match is over.*",last)[0])
    print("calls",n,"other than the first line",dev)
