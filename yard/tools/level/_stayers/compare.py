"""compare.py CASE BEFORE AFTER: for each held board, what leaving at once and the best and worst of staying gave, before and after."""
import json
import sys

case, before, after = sys.argv[1:4]


def boards(path):
    out, part, name = {}, None, ""
    for line in open(path):
        if line.startswith("==>") or line.startswith("##"):
            name = "low" if "low" in line or "strong" in line else ""
        if not line.startswith("{"):
            continue
        o = json.loads(line)
        if o.get("c") == case:
            part = [o, []]
            out[(name, o["board"])] = part
        elif part is not None and "t" in o and o["ifClosed"]:
            part[1].append(o["ifClosed"])
        elif part is not None and "held" in o:
            t = o["closedThen"]
            part[1].append({"hp": 0, "gold": 0} if t == "lost" else t)
    return out


b, a = boards(before), boards(after)
sums = {"b": [], "a": []}
for k in sorted(set(b) | set(a)):
    row = []
    for tag, side in (("b", b), ("a", a)):
        if k not in side:
            row.append("-")
            continue
        o, later = side[k]
        if "no" in o:
            row.append(f"{o['no']} hp {o['hp']}")
            sums[tag].append((o["hp0"], o["hp"]))
            continue
        c = o["closedNow"]
        hp = 0 if c == "lost" else c["hp"]
        sums[tag].append((o["start"]["hp"], hp))
        turn = "lost" if c == "lost" else "T%d" % c["turn"]
        row.append(f"in {o['start']['hp']}/{o['start']['max']} {turn} out {hp}; later {[x['hp'] for x in later]}")
    print(k, "| before:", row[0], "| after:", row[1])
for tag, name in (("b", "before"), ("a", "after")):
    n = len(sums[tag]) or 1
    print(name, "boards", len(sums[tag]), "in", round(sum(x for x, _ in sums[tag]) / n), "out", round(sum(y for _, y in sums[tag]) / n))
