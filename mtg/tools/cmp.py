import json,re
S=json.load(open("/tmp/mtg/scry/cards.json")); M=json.load(open("/tmp/mtg/scry/mine.json"))
by={}
for n,c in S.items():
    by[n]=c
    for f in c.get("card_faces",[]): by[f["name"]]=c
def norm(t): return re.sub(r"\s+"," ",re.sub(r"\([^)]*\)","",(t or "").replace("−","-").replace("—","-"))).strip().lower()
for n,m in M.items():
    c=by.get(n)
    if not c: print("NO",n); continue
    faces=c.get("card_faces") or [c]
    o="\n".join(f.get("oracle_text","") for f in faces)
    pt=(c.get("power"),c.get("toughness")) if "power" in c else (faces[0].get("power"),faces[0].get("toughness"))
    cost=c.get("mana_cost") or faces[0].get("mana_cost")
    d=[]
    if (m["cost"] or "")!=(cost or "").split(" //")[0]: d.append(("cost",m["cost"],cost))
    if m["p"] is not None and (str(m["p"]),str(m["t"]))!=pt: d.append(("pt",m["p"],m["t"],pt))
    if norm(m["text"])!=norm(o): d.append("TEXT")
    print(f"## {n} {m['cost']} {m['p']}/{m['t']} {m['decks']} {d if d else ''}")
    print("   ", (m["text"] or "").replace("\n"," | "))
    if "TEXT" in d: print("  SF:", o.replace("\n"," | "))
