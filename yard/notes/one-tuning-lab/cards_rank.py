# Lab script (one-tuning, 2026-12-08): a card sweep's rows (lab-cards.ts rows.json) ranked within each rarity, so a card
# over-tuned by itself stands out from its rarity's spread: robust z (median and median absolute deviation of the
# rarity's cards), on HP left and on damage a turn, base faces and upgraded faces apart.
#   python3 notes/one-tuning-lab/cards_rank.py DIR [DIR ...]   (each a lab-cards.ts --out folder)
import json, sys, os, statistics


def robust(xs):
    med = statistics.median(xs)
    mad = statistics.median([abs(x - med) for x in xs]) * 1.4826 or 1e-9
    return med, mad


for d in sys.argv[1:]:
    data = json.load(open(os.path.join(d, "rows.json")))
    rows = data["rows"]
    print(f"## {d}: act {data['act']}, {len(rows)} arms; shells: {'; '.join(data['shells'])}")
    for face in ("base", "up"):
        sel = [r for r in rows if (r["what"].endswith("+")) == (face == "up") and not r["what"].endswith("^")]
        if not sel:
            continue
        print(f"### {face} faces")
        print("rarity | n | HP left median (MAD) | dmg/turn median (MAD)")
        by = {}
        for r in sel:
            by.setdefault(r["rarity"], []).append(r)
        stats = {}
        for rar, rs in sorted(by.items()):
            v = robust([r["value"]["mean"] for r in rs])
            dm = robust([r["dealt"]["mean"] for r in rs])
            stats[rar] = (v, dm)
            print(f"{rar} | {len(rs)} | {v[0]:+.1f} ({v[1]:.1f}) | {dm[0]:+.1f} ({dm[1]:.1f})")
        print("card | rarity | HP left [95%] | z | dmg/turn [95%] | z")
        scored = []
        for r in sel:
            (vm, vs), (dmm, dms) = stats[r["rarity"]]
            zv = (r["value"]["mean"] - vm) / vs
            zd = (r["dealt"]["mean"] - dmm) / dms
            scored.append((max(zv, zd), zv, zd, r))
        scored.sort(key=lambda t: -t[0])
        for top, zv, zd, r in scored[:18]:
            v, dl = r["value"], r["dealt"]
            print(f"{r['what']} | {r['rarity']} | {v['mean']:+.1f} [{v['lo']:+.1f}, {v['hi']:+.1f}] | {zv:+.1f} | {dl['mean']:+.1f} [{dl['lo']:+.1f}, {dl['hi']:+.1f}] | {zd:+.1f}")
        print("...")
        for top, zv, zd, r in scored[-5:]:
            v, dl = r["value"], r["dealt"]
            print(f"{r['what']} | {r['rarity']} | {v['mean']:+.1f} | {zv:+.1f} | {dl['mean']:+.1f} | {zd:+.1f}")
        print()
