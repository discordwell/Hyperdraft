#!/usr/bin/env python3
"""Write generated.json: per catalog key, what the full run made and how it fared.

  build_generated.py JOBS.json

Reads the batch logs full<N>.log and their full<N>.time beside the jobs file, each raw
image's sidecar, matte_report.json (from matte_gate.py) and, for the images the pilot made,
the pilot's rejected versions in rejected/C. Paths are relative to the repo root.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


def rel(p):
    return str(Path(p).resolve().relative_to(ROOT))


def main(argv):
    jobs_path = Path(argv[0]).resolve()
    base = jobs_path.parent
    jobs = json.loads(jobs_path.read_text())
    matte = json.loads((base / "matte_report.json").read_text()) if (base / "matte_report.json").exists() else {}
    runs, calls = [], {}
    for log in sorted(base.glob("full*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem))):
        t = (base / (log.stem + ".time")).read_text().split()
        start, end = int(t[t.index("start") + 2]), (int(t[t.index("end") + 2]) if "end" in t else None)
        n = {"ok": 0, "failed": 0, "skipped": 0}
        for line in log.read_text().splitlines():
            r = json.loads(line)
            if "status" not in r:
                continue
            n[r["status"]] += 1
            if r["status"] != "skipped":
                calls.setdefault(rel(r["out"]), []).append(r | {"run": log.stem})
        runs.append({"run": log.stem, "start_utc": t[1], "wall_seconds": end - start if end else None, **n})
    rejected = base.parents[1] / "rejected" / "C"
    out, totals = {}, {"jobs": len(jobs), "ok": 0, "failed": 0, "not_run": 0, "made_in_pilot": 0, "made_in_full": 0,
                       "transparent": 0, "gate_pass": 0, "gate_fail": 0}
    for job in jobs:
        raw = (base / job["out"]).resolve()
        attempts = calls.get(rel(raw), [])
        side_path = Path(str(raw) + ".json")
        side = json.loads(side_path.read_text()) if side_path.exists() else None
        made_in = "full" if any(c["status"] == "ok" for c in attempts) else ("pilot" if raw.exists() else None)
        n_attempts = len(attempts)
        if made_in == "pilot":
            n_attempts = 1 + sum(".matte" not in f.name for f in rejected.glob(raw.stem + "_v*.png"))
        rec = {
            "kind": job["kind"],
            "status": "ok" if raw.exists() else ("failed" if attempts else "not_run"),
            "made_in": made_in,
            "raw": rel(raw) if raw.exists() else None,
            "matte": None, "gate": None,
            "attempts": n_attempts,
            "failures": [c["error"] for c in attempts if c["status"] == "failed"],
            "wall_seconds": side and side["wall_seconds"],
            "tool_seconds": side and side["tool_seconds"],
            "mode": side and side["mode"],
            "size": side and [side["width"], side["height"]],
        }
        if job.get("transparent"):
            totals["transparent"] += 1
            m = matte.get(job["key"])
            if m and m["raw_sha256"] == (side and side["sha256"]):
                rep = m["report"]
                rec["matte"] = rel(m["matte"])
                rec["gate"] = m["gate"] | {k: rep[k] for k in ("alpha", "components", "fringe_px", "largest_share",
                                                               "background_share", "specks_dropped_px")}
                totals["gate_pass" if m["gate"]["pass"] else "gate_fail"] += 1
        totals[rec["status"]] += 1
        if made_in:
            totals["made_in_" + made_in] += 1
        out[job["key"]] = rec
    totals["calls_this_run"] = sum(len(v) for v in calls.values())
    totals["failed_calls_this_run"] = sum(c["status"] == "failed" for v in calls.values() for c in v)
    totals["batch_wall_seconds"] = sum(r["wall_seconds"] or 0 for r in runs)
    totals["image_wall_seconds_this_run"] = round(sum(r["wall_seconds"] or 0 for k, r in out.items()
                                                      if r["made_in"] == "full"), 1)
    doc = {"style": "C", "jobs_file": rel(jobs_path), "runs": runs, "totals": totals, "images": out}
    (base / "generated.json").write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({"runs": runs, "totals": totals}, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
