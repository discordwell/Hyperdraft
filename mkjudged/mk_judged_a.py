import re, json

D = "~/lab/ask14/held2/"
V = """hearthstone-1 yn
hearthstone-2 y
hearthstone-3 y
hearthstone-4 nynn
hearthstone-5 nynn
hearthstone-6 hn
hearthstone-7 nh
hearthstone-8 nyn
hearthstone-9 n
hearthstone-10 yy
hearthstone-11 nhhy
hearthstone-12 nnny
hearthstone-13 yhnn
hearthstone-14 yhh
kindling-1 y
kindling-2 nynnn
kindling-3 y
kindling-4 nnny
kindling-5 yn
kindling-6 nn
kindling-7 yy
kindling-8
kindling-9
kindling-10 hhnhyh
kindling-11 hn
kindling-12 nnnny
kindling-13 hyh
kindling-14 nnnnn
minecraft-1 h
minecraft-2 y
minecraft-3 ynnny
minecraft-4 nnyn
minecraft-5 y
minecraft-6 hh
minecraft-7 nyn
minecraft-8 nynnn
minecraft-9 nyy
minecraft-10 nnny
minecraft-11 nnn
minecraft-12 nhyh
minecraft-13 nnnnyy
minecraft-14 nhny
scp-1 hyynn
scp-2 ny
scp-3 nnyn
scp-4 nyn
scp-5 nnnnyy
scp-6 hnyyn
scp-7 hny
scp-8
scp-9 hyy
scp-10 nhhnny
scp-11 yn
scp-12 ynhnn
scp-13 nnhhnn
scp-14 nyh
mtg-1 y
mtg-2 ny
mtg-3 n
mtg-4 nny
mtg-5 h
mtg-6 hynyhn
mtg-7 nyyn
mtg-8 yh
mtg-9 ynnn
mtg-10 nnnnny
mtg-11 ynnnnn
mtg-12 nnyy
mtg-13
mtg-14 ynn
draft-1 y
draft-2 y
draft-3 yhnn
draft-4 nhnn
draft-5 hnnh
draft-6 y
draft-7 yny
draft-8 h
draft-9 n
draft-10 nyn
draft-11 hnhy
draft-12 nyh
draft-13 nnyy
draft-14 ynnn"""
W = dict(y="yes", h="half", n="no")
out = {}
for l in V.split("\n"):
    p = l.split()
    out[p[0]] = [W[c] for c in (p[1] if len(p) > 1 else "")]
cnt = {}
cur = None
for l in open(D + "judge-a.txt"):
    if l.startswith("## "):
        cur = l[3:].strip()
        cnt[cur] = 0
    m = re.match(r"  \[(\d+)\] ", l)
    if m:
        assert int(m[1]) == cnt[cur], l
        cnt[cur] += 1
bad = [(k, cnt.get(k), len(out.get(k, []))) for k in set(cnt) | set(out)
       if k not in cnt or k not in out or cnt[k] != len(out[k])]
print("mismatches", bad, "questions", len(cnt), "candidates", sum(cnt.values()))
if not bad:
    json.dump(out, open(D + "judged-a.json", "w"), indent=1)
    print("written")
