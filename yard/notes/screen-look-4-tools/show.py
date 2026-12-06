# Prints the last screen's controls and facts from a run's log (out/<tag>.jsonl).
import json, sys
tag = sys.argv[1]
d = None
for l in open(f"out/{tag}.jsonl"):
    x = json.loads(l)
    if "facts" in x: d = x
f = d["facts"]
print(d["still"], "run words", d["runWords"]["screen"], "|", d["runWords"]["text"][:300])
for l in f["leads"]: print(" LEAD", l["title"], "|", l["hook"], "|", l["facts"], "|", [b["text"] for b in l["follow"]], l["pics"], "must" if l["must"] else "")
if f["news"]: print(" NEWS", f["news"])
for b in f["buttons"]:
    if b.get("control") in ("deck", "casebook", "log") or b.get("label") in ("Menu",) or (b.get("label") or "").startswith("Relics"): continue
    print(" BTN", b["text"], "|", b.get("label"), "|", b.get("key"), "|", "on" if b["enabled"] else "off")
if f["duty"]: print(" DUTY", [x["label"] or x["text"] for x in f["duty"]])
if f["relics"]: print(" RELICS", f["relics"])
print(" RUNBAR", f["runbar"][:4])
