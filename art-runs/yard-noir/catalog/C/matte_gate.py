#!/usr/bin/env python3
"""Matte every transparent job's raw image into matte/ and gate on the report (PROBE.md recipe 3, 8).

  matte_gate.py JOBS.json [-j 6]

raw/C/x.png -> matte/C/x.png (never over the raw file). Writes matte_report.json beside the
jobs file: per key the matte report, the sidecar's mode and the gate. A key whose raw sha256
is unchanged since the last report is not re-matted. Gate: alpha real, sidecar mode RGBA,
components 1 (every char, bust and relic prompt asks for one figure or one object), fringe <= 2.
"""
import argparse
import hashlib
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[4] / "yard" / "tools" / "art"
sys.path.insert(0, str(TOOLS))
from codex_image import matte  # noqa: E402

WANT_COMPONENTS = 1


def one(args):
    key, raw, dst = args
    rep = matte(raw, dst)
    rep.pop("src"), rep.pop("dst")
    return key, rep


def gate(rep, mode):
    why = []
    if rep["alpha"] != "real":
        why.append(f"alpha {rep['alpha']}")
    if mode != "RGBA":
        why.append(f"sidecar mode {mode}")
    if rep["components"] != WANT_COMPONENTS:
        why.append(f"components {rep['components']} (want {WANT_COMPONENTS})")
    if rep["fringe_px"] > 2:
        why.append(f"fringe {rep['fringe_px']} px")
    return {"pass": not why, "why": why}


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("jobs")
    ap.add_argument("-j", type=int, default=6)
    a = ap.parse_args(argv)
    jobs_path = Path(a.jobs).resolve()
    base = jobs_path.parent
    rep_path = base / "matte_report.json"
    old = json.loads(rep_path.read_text()) if rep_path.exists() else {}
    todo, out = [], {}
    for job in json.loads(jobs_path.read_text()):
        if not job.get("transparent"):
            continue
        raw = (base / job["out"]).resolve()
        if not raw.exists() or not Path(str(raw) + ".json").exists():  # sidecar lands just after the image
            continue
        dst = Path(str(raw).replace("/raw/", "/matte/"))
        assert dst != raw, raw
        dst.parent.mkdir(parents=True, exist_ok=True)
        side = json.loads(Path(str(raw) + ".json").read_text())
        sha = hashlib.sha256(raw.read_bytes()).hexdigest()
        out[job["key"]] = {"raw": str(raw), "matte": str(dst), "raw_sha256": sha, "mode": side["mode"]}
        prev = old.get(job["key"])
        if prev and prev.get("raw_sha256") == sha and dst.exists():
            out[job["key"]]["report"] = prev["report"]
        else:
            todo.append((job["key"], str(raw), str(dst)))
    with ProcessPoolExecutor(max_workers=a.j) as pool:
        for key, rep in pool.map(one, todo):
            out[key]["report"] = rep
    for key, r in out.items():
        r["gate"] = gate(r["report"], r["mode"])
    rep_path.write_text(json.dumps(out, indent=1) + "\n")
    fails = {k: r["gate"]["why"] for k, r in out.items() if not r["gate"]["pass"]}
    print(json.dumps({"matted_now": len(todo), "total": len(out), "gate_fail": len(fails)}))
    for k, why in fails.items():
        print(f"FAIL {k}: {'; '.join(why)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
