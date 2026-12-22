import sys,os; TREE=os.environ.get("TREE","/tmp/ap2/snap"); sys.path[:0]=[TREE]
sys.argv=["count.py","/tmp/ap2/null.jsonl","0-0"]
exec(open("/tmp/ap2/count.py").read().split("out=sys.argv[1]")[0])
seen=set()
s=int(os.environ["SEED"]); mine=["azorius","red","izzet","jeskai"]; al=list(D); pairs=[(a,b) for a in mine for b in al]
a,b=pairs[s%32]
if (s//32)%2: a,b=b,a
m=Match(f"{s:016x}",Setup("mtg",(D[a],D[b]),None,"hard",s//64+7,guest=None))
who=0 if a=="azorius" else 1; n=0
while m.ended is None and n<3000:
    k=len(m.steps)
    if not m.foe_step(): break
    n+=1
    bd=m.board(seat=m.seats[who])
    if any("Ugin" in str(c.get("name")) for c in [bd["cards"][i] for i in bd["you"]["others"]]):
        u=[bd["cards"][i] for i in bd["you"]["others"] if "Ugin" in str(bd["cards"][i].get("name"))][0]
        for st in m.steps[k:]: print(m.game.state.turn_number, st.seat==m.seats[who] if hasattr(st,"seat") else "", u.get("loyalty"), st.label[:150])
print(m.ended)
