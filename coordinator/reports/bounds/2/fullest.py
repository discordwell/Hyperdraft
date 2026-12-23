"""fullest.py <out.jsonl>...: the worst of what full.py measured, by what was asked."""
import json, sys
for path in sys.argv[1:]:
    rows = [json.loads(x) for x in open(path)]
    print(f"{path}: {len(rows)} positions, moves listed at most {max(r['able'] for r in rows)}")
    for w in [k for k in rows[0] if k not in ("game", "seed", "decks", "able")]:
        bad = [r for r in rows if not isinstance(r.get(w), dict)]
        ok = [r for r in rows if isinstance(r.get(w), dict)]
        for r in bad[:3]:
            print("  ", w, r["seed"], r["decks"], r.get(w))
        for by in ("cpu", "mb", "high", "copies"):
            top = sorted([r for r in ok if by in r[w]], key=lambda r: -r[w][by])[:3]
            print(f"  {w:8} worst {by:6}", "; ".join(f"{r[w][by]} (seed {r['seed']}, {'/'.join(r['decks'])}, {r['able']} moves)" for r in top))
