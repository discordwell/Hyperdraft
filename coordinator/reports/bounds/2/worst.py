"""worst.py <out.jsonl>...: the worst decisions of what was measured."""
import json, sys

for path in sys.argv[1:]:
    rows, matches, died = [], 0, 0
    for line in open(path):
        m = json.loads(line)
        matches += 1
        died += "died" in m
        for n, bot, cpu, mb, copies, *_ in m["each"]:
            rows.append((cpu, mb, copies, bot, m["seed"], m["decks"], n))
    print(f"{path}: {matches} matches, {len(rows)} decisions, {died} out of memory")
    print("  highest memory of a process, MB:", max((e[6] for x in open(path) for e in json.loads(x)["each"] if len(e) > 6), default=None))
    for bot in ("hard", "regular"):
        own = [r for r in rows if r[3] == bot]
        if not own:
            continue
        c = sorted(r[0] for r in own)
        print(f"  {bot}: seconds median {c[len(c)//2]:.2f}, 99th {c[len(c)*99//100]:.2f}, most {c[-1]:.2f}; most MB {max(r[1] for r in own)}; most copies {max(r[2] for r in own)}")
    for what, i in (("seconds", 0), ("MB", 1), ("copies", 2)):
        print("  worst by", what)
        for r in sorted(rows, key=lambda r: -r[i])[:5]:
            print("   ", r)
