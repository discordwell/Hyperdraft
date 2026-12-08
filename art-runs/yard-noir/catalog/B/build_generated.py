#!/usr/bin/env python3
"""Write generated.json: per catalog key, what the full run made and how it fared.

  build_generated.py JOBS.json [--held KEY=WHY ...]

Reads the batch logs full<N>.log, redo<N>.log (the redo of the lookers' rejects) and touchup<N>.log (the owner's
touch-up of six passed images, 2026-12-03) and their
.time stamps beside the jobs file, each raw image's sidecar, matte_report.json (from matte_gate.py),
every rejected version in rejected/B (<stem>.a<N>.png) and the final verdicts in qa/B/*.json.
attempts = rejected versions + the image in place + calls that made no image.
A key given with --held was left out of the full run (the pilot held it back). Paths are relative to the repo root.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


def rel(p):
    return str(Path(p).resolve().relative_to(ROOT))


def main(argv):
    held = dict(a.split("=", 1) for a in argv[2:]) if argv[1:2] == ["--held"] else {}
    jobs_path = Path(argv[0]).resolve()
    base = jobs_path.parent
    jobs = json.loads(jobs_path.read_text())
    matte = json.loads((base / "matte_report.json").read_text()) if (base / "matte_report.json").exists() else {}
    runs, calls = [], {}
    logs = sorted(base.glob("full*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))
    logs += sorted(base.glob("redo*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))
    logs += sorted(base.glob("touchup*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))
    logs += sorted(base.glob("topup*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))  # the top-up (2026-12-03): bystanders, force, eight plates
    logs += sorted(base.glob("acts[0-9]*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))  # art-acts (2026-12-05): Acts 2 and 3
    logs += sorted(base.glob("hub[0-9]*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem)))  # art-hub (2026-12-06): the screens between cases
    logs += sorted(base.glob("t4[a-z].log"), key=lambda p: p.stem)  # top-up 4 (2026-12-07): the motion study's poses, own skins, cards, districts, story v2
    logs += sorted(base.glob("t5[a-z].log"), key=lambda p: p.stem)  # top-up 5 (2026-12-07): the motion's recover, contact and fall paintings
    logs += sorted(base.glob("t6[a-z].log"), key=lambda p: p.stem)  # top-up 6 (2026-12-08): the third story's (Her Mark) pictures
    for log in logs:
        t = (base / (log.stem + ".time")).read_text().split()
        start, end = int(t[t.index("start") + 2]), (int(t[t.index("end") + 2]) if "end" in t else None)
        n = {"ok": 0, "failed": 0, "skipped": 0}
        for line in log.read_text().splitlines():
            r = json.loads(line)
            if "status" not in r:  # the batch's summary line; skipped jobs print no line of their own
                n["skipped"] = r.get("skipped", n["skipped"])
                continue
            n[r["status"]] += 1
            if r["status"] != "skipped":
                calls.setdefault(rel(r["out"]), []).append(r | {"run": log.stem})
        runs.append({"run": log.stem, "start_utc": t[1], "wall_seconds": end - start if end else None, **n})
    rejected = base.parents[1] / "rejected" / "B"
    verdicts = {}
    for f in sorted((base.parents[1] / "qa" / "B").glob("*.json")):
        for e in json.loads(f.read_text()):
            verdicts[e["key"]] = {"verdict": e["verdict"], "faults": e["faults"], "share": f.stem}
    out, totals = {}, {"jobs": len(jobs), "ok": 0, "failed": 0, "not_run": 0, "made_in_pilot": 0, "made_in_full": 0,
                       "held_back": 0, "transparent": 0, "gate_pass": 0, "gate_fail": 0,
                       "made_in_redo": 0, "made_in_touchup": 0, "made_in_topup": 0, "made_in_acts": 0, "made_in_hub": 0, "made_in_topup4": 0, "made_in_topup5": 0, "made_in_topup6": 0, "gate_edge_pass": 0, "gate_edge_fail": 0, "pass": 0, "reject": 0,
                       "unjudged": 0}
    for job in jobs:
        raw = (base / job["out"]).resolve()
        attempts = calls.get(rel(raw), [])
        side_path = Path(str(raw) + ".json")
        side = json.loads(side_path.read_text()) if side_path.exists() else None
        oks = [c for c in attempts if c["status"] == "ok"]
        made_in = (oks[-1]["run"].rstrip("0123456789") if oks else "pilot") if raw.exists() else None
        if made_in is not None and made_in.startswith("t4"):  # top-up 4's batches are t4a, t4b, ...
            made_in = "topup4"
        if made_in is not None and made_in.startswith("t5"):  # top-up 5's: t5a, t5b, ...
            made_in = "topup5"
        if made_in is not None and made_in.startswith("t6"):  # top-up 6's: t6a, ...
            made_in = "topup6"
        rejects = sum(".matte" not in f.name for f in rejected.glob(raw.stem + ".a*.png"))  # <stem>.a<N>.png
        n_attempts = rejects + raw.exists() + sum(c["status"] == "failed" for c in attempts)
        rec = {
            "kind": job["kind"],
            "status": "ok" if raw.exists() else ("failed" if attempts else ("held_back" if job["key"] in held else "not_run")),
            "made_in": made_in,
            "raw": rel(raw) if raw.exists() else None,
            "matte": None, "gate": None, "gate_edge": None,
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
                rec["gate"] = m["gate"] | {k: rep[k] for k in ("alpha", "components", "fringe_px", "edge_px", "largest_share",
                                                               "background_share", "specks_dropped_px")}
                rec["gate_edge"] = m["gate_edge"]
                totals["gate_pass" if m["gate"]["pass"] else "gate_fail"] += 1
                totals["gate_edge_pass" if m["gate_edge"]["pass"] else "gate_edge_fail"] += 1
        if job["key"] in held:
            rec["held_back"] = held[job["key"]]
        v = verdicts.get(job["key"])
        rec["verdict"] = v and v["verdict"]
        rec["verdict_file"] = v and f"art-runs/yard-noir/qa/B/{v['share']}.json"
        totals[v["verdict"] if v else "unjudged"] += 1
        totals[rec["status"]] += 1
        if made_in:
            totals["made_in_" + made_in] += 1
        out[job["key"]] = rec
    totals["calls_this_run"] = sum(len(v) for v in calls.values())
    totals["failed_calls_this_run"] = sum(c["status"] == "failed" for v in calls.values() for c in v)
    totals["batch_wall_seconds"] = sum(r["wall_seconds"] or 0 for r in runs)
    totals["image_wall_seconds_this_run"] = round(sum(r["wall_seconds"] or 0 for k, r in out.items()
                                                      if r["made_in"] in ("full", "redo", "touchup", "topup", "acts", "hub", "topup4", "topup5", "topup6")), 1)
    totals["ok_calls_this_run"] = sum(c["status"] == "ok" for v in calls.values() for c in v)
    redo = [c for v in calls.values() for c in v if c["run"].startswith("redo")]
    totals["redo_calls"] = len(redo)
    totals["redo_ok_calls"] = sum(c["status"] == "ok" for c in redo)
    totals["redo_failed_calls"] = sum(c["status"] == "failed" for c in redo)
    touch = [c for v in calls.values() for c in v if c["run"].startswith("touchup")]
    totals["touchup_calls"] = len(touch)
    totals["touchup_ok_calls"] = sum(c["status"] == "ok" for c in touch)
    totals["touchup_failed_calls"] = sum(c["status"] == "failed" for c in touch)
    top = [c for v in calls.values() for c in v if c["run"].startswith("topup")]
    totals["topup_calls"] = len(top)
    totals["topup_ok_calls"] = sum(c["status"] == "ok" for c in top)
    totals["topup_failed_calls"] = sum(c["status"] == "failed" for c in top)
    acts = [c for v in calls.values() for c in v if c["run"].startswith("acts")]
    totals["acts_calls"] = len(acts)
    totals["acts_ok_calls"] = sum(c["status"] == "ok" for c in acts)
    totals["acts_failed_calls"] = sum(c["status"] == "failed" for c in acts)
    hub = [c for v in calls.values() for c in v if c["run"].startswith("hub")]
    totals["hub_calls"] = len(hub)
    totals["hub_ok_calls"] = sum(c["status"] == "ok" for c in hub)
    totals["hub_failed_calls"] = sum(c["status"] == "failed" for c in hub)
    t4 = [c for v in calls.values() for c in v if c["run"].startswith("t4")]
    totals["topup4_calls"] = len(t4)
    totals["topup4_ok_calls"] = sum(c["status"] == "ok" for c in t4)
    totals["topup4_failed_calls"] = sum(c["status"] == "failed" for c in t4)
    t5 = [c for v in calls.values() for c in v if c["run"].startswith("t5")]
    totals["topup5_calls"] = len(t5)
    totals["topup5_ok_calls"] = sum(c["status"] == "ok" for c in t5)
    totals["topup5_failed_calls"] = sum(c["status"] == "failed" for c in t5)
    t6 = [c for v in calls.values() for c in v if c["run"].startswith("t6")]
    totals["topup6_calls"] = len(t6)
    totals["topup6_ok_calls"] = sum(c["status"] == "ok" for c in t6)
    totals["topup6_failed_calls"] = sum(c["status"] == "failed" for c in t6)
    doc = {"style": "B", "jobs_file": rel(jobs_path), "runs": runs, "totals": totals, "images": out}
    (base / "generated.json").write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({"runs": runs, "totals": totals}, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
