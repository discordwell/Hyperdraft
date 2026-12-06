#!/usr/bin/env python3
"""The redo stage's two moves: set a rejected image aside, and slice jobs to remake.

  redo.py reject KEY "WHY"           raw/B/<stem>.png (+ .json sidecar, + matte/B/<stem>.png) ->
                                     rejected/B/<stem>.a<N>.png (+ .png.json, + .a<N>.matte.png), N the
                                     attempt that made it; appends "- <file> (attempt N): WHY" to rejected/B/log.md
  redo.py slice OUT.json KEY...      the jobs.json entries for KEY... (the catalog's current prompts) -> OUT.json

Nothing is ever written over a raw file (PROBE.md recipe 8): a reject is moved, never copied over.
"""
import json
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
RUNS = BASE.parents[1]
REJ = RUNS / "rejected" / "B"


def jobs():
    return {j["key"]: j for j in json.loads((BASE / "jobs.json").read_text())}


def reject(key, why):
    job = jobs()[key]
    raw = (BASE / job["out"]).resolve()
    if not raw.exists():
        raise SystemExit(f"{key}: no raw image at {raw}")
    n = 1 + sum(".matte" not in f.name and not f.name.endswith(".json") for f in REJ.glob(raw.stem + ".a*.png"))
    dst = REJ / f"{raw.stem}.a{n}.png"
    if dst.exists():
        raise SystemExit(f"{dst} exists")
    REJ.mkdir(parents=True, exist_ok=True)
    raw.rename(dst)
    side = Path(str(raw) + ".json")
    if side.exists():
        side.rename(Path(str(dst) + ".json"))
    matte = Path(str(raw).replace("/raw/", "/matte/"))
    if matte != raw and matte.exists():
        matte.rename(REJ / f"{raw.stem}.a{n}.matte.png")
    with (REJ / "log.md").open("a") as f:
        f.write(f"- {dst.name} (attempt {n}): {why}\n")
    print(f"{key} -> {dst.relative_to(RUNS)}")


def slice_(out, keys):
    by = jobs()
    missing = [k for k in keys if k not in by]
    if missing:
        raise SystemExit(f"not in jobs.json: {missing}")
    present = [k for k in keys if (BASE / by[k]["out"]).exists()]
    if present:
        raise SystemExit(f"raw image still in place (reject it first): {present}")
    Path(out).write_text(json.dumps([by[k] for k in keys], indent=1, ensure_ascii=False) + "\n")
    print(f"{out}: {len(keys)} jobs")


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    if cmd == "reject":
        reject(rest[0], rest[1])
    elif cmd == "slice":
        slice_(rest[0], rest[1:])
    else:
        raise SystemExit(__doc__)
