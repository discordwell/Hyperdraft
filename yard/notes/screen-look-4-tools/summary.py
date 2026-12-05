# One play's summary from its jsonl: stills with words and geometry, sweeps, notes, the end.
import json, sys
for tag in sys.argv[1:]:
    rows = [json.loads(l) for l in open(f"/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/notes/screen-look-3-tools/out/{tag}.jsonl")]
    worst = max((r for r in rows if "words" in r and r.get("view") == "encounter" and r.get("kind") in ("start", "moved")), key=lambda r: r["words"]["atRest"], default=None)
    sw = [r for r in rows if "sweep" in r]
    n = sum(r["n"] for r in sw); bad = [b for r in sw for b in r["bad"]]
    end = next((r for r in rows if "end" in r), None)
    print(f"## {tag}: turns {max((r.get('turn') or 0) for r in rows if 'still' in r)}, end {end and end['end']} hp {end and end['hp']}; sweeps {len(sw)}, staged {n}, differ {len(bad)}; worst words {worst and worst['words']['atRest']} at {worst and worst['still']}")
    for r in rows:
        if "still" in r and (r["geo"]["problems"] or r["words"]["flags"] or r["words"]["atRest"] > 30) and r.get("view") == "encounter":
            print(f"   {r['still']}: words {r['words']['atRest']} {r['words']['flags'] or ''} geo {r['geo']['problems'][:4]}")
        if "note" in r: print(f"   NOTE {r['note']}")
    seen = set()
    for b in bad:
        key = tuple(b[1])
        if key in seen: continue
        seen.add(key); print(f"   DIFF {b}")
