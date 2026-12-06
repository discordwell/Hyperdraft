#!/usr/bin/env python3
"""Matte every transparent job's raw image into matte/ and gate on the report (PROBE.md recipe 3, 8).

  matte_gate.py JOBS.json [-j 6]

raw/B/x.png -> matte/B/x.png (never over the raw file). Writes matte_report.json beside the
jobs file: per key the matte report, the sidecar's mode and the gate. A key whose raw sha256
is unchanged since the last report is not re-matted. Gate: alpha real, sidecar mode RGBA,
components 1 (every char, bust and relic prompt asks for one figure or one object; the pair of dice
may come as 1 or 2), fringe <= 2. Also records review.py's edge_px, the edge gate packet B names for
style B (gouache edges read fringe 3 where the eye sees 1 px), as gate_edge: the same gate with
edge_px <= 2 in place of fringe_px <= 2.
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
from review import edge_px  # noqa: E402
from PIL import Image  # noqa: E402

WANT_COMPONENTS = {"relic/loaded_dice": (1, 2)}  # default (1,)


def one(args):
    key, raw, dst = args
    rep = matte(raw, dst)
    rep.pop("src"), rep.pop("dst")
    rep["edge_px"] = edge_px(Image.open(dst).convert("RGBA"))
    return key, rep


def gate(key, rep, mode, edge=False):
    want = WANT_COMPONENTS.get(key, (1,))
    why = []
    if rep["alpha"] != "real":
        why.append(f"alpha {rep['alpha']}")
    if mode != "RGBA":
        why.append(f"sidecar mode {mode}")
    if rep["components"] not in want:
        why.append(f"components {rep['components']} (want {' or '.join(map(str, want))})")
    if edge and rep["edge_px"] > 2:
        why.append(f"edge {rep['edge_px']} px")
    if not edge and rep["fringe_px"] > 2:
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
        if prev and prev.get("raw_sha256") == sha and dst.exists() and "edge_px" in prev["report"]:
            out[job["key"]]["report"] = prev["report"]
        else:
            todo.append((job["key"], str(raw), str(dst)))
    with ProcessPoolExecutor(max_workers=a.j) as pool:
        for key, rep in pool.map(one, todo):
            out[key]["report"] = rep
    for key, r in out.items():
        r["gate"] = gate(key, r["report"], r["mode"])
        r["gate_edge"] = gate(key, r["report"], r["mode"], edge=True)
    rep_path.write_text(json.dumps(out, indent=1) + "\n")
    fails = {k: r for k, r in out.items() if not r["gate"]["pass"]}
    print(json.dumps({"matted_now": len(todo), "total": len(out), "gate_fail": len(fails),
                      "gate_edge_fail": sum(not r["gate_edge"]["pass"] for r in out.values())}))
    for k, r in fails.items():
        print(f"FAIL {k}: {'; '.join(r['gate']['why'])} (edge_px {r['report']['edge_px']};"
              f" edge gate {'pass' if r['gate_edge']['pass'] else 'FAIL: ' + '; '.join(r['gate_edge']['why'])})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
