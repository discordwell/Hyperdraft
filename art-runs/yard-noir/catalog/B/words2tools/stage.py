#!/usr/bin/env python3
"""Words-art 2 (2026-12-09): repaints painted to raw/B/staging/ and swapped in only after they pass.

  stage.py aside KEY "WHY"          copy the key's raw (+ sidecar, + matte) to rejected/B/<stem>.a<N>.png as the picture a
                                    repaint is painted from, the raw left in place so the finals never lose it; log.md line
  stage.py batch OUT.json KEY...    the jobs.json entries for KEY..., each a NEW picture's out kept, a repaint's (raw in
                                    place) out moved to raw/B/staging/<file>
  stage.py reject KEY "WHY"         a staged (or new) try that failed the look -> rejected/B/<stem>.a<N>.png, log.md line
  stage.py swap KEY "WHY"           a staged try that passed replaces the raw: the old raw is set aside first (moved to
                                    rejected/B unless `aside` already copied it there), its matte with it
N is redo.py's: one more than the versions of that stem already in rejected/B. Nothing is written over a raw file but by
swap, after the old one is kept in rejected/B.
"""
import json
import shutil
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
RUNS = BASE.parents[1]
RAW = RUNS / "raw" / "B"
STAGE = RAW / "staging"
REJ = RUNS / "rejected" / "B"
MATTE = RUNS / "matte" / "B"


def jobs():
    return {j["key"]: j for j in json.loads((BASE / "jobs.json").read_text())}


def stem_of(key):
    return Path(jobs()[key]["out"]).stem


def next_n(stem):
    return 1 + sum(".matte" not in f.name and not f.name.endswith(".json") for f in REJ.glob(stem + ".a*.png"))


def log(line):
    with (REJ / "log.md").open("a") as f:
        f.write(line + "\n")


def file_of(key):
    return Path(jobs()[key]["out"]).name


def aside(key, why, move=False):
    name = file_of(key)
    raw = RAW / name
    if not raw.exists():
        raise SystemExit(f"{key}: no raw at {raw}")
    n = next_n(raw.stem)
    dst = REJ / f"{raw.stem}.a{n}.png"
    (shutil.move if move else shutil.copy2)(raw, dst)
    side = Path(str(raw) + ".json")
    if side.exists():
        (shutil.move if move else shutil.copy2)(side, Path(str(dst) + ".json"))
    matte = MATTE / name
    if matte.exists():
        (shutil.move if move else shutil.copy2)(matte, REJ / f"{raw.stem}.a{n}.matte.png")
    log(f"- {dst.name} (attempt {n}): {why}")
    print(f"{key} -> {dst.relative_to(RUNS)}")
    return dst


def batch(out, keys):
    by = jobs()
    picked = []
    for k in keys:
        j = dict(by[k])
        if (RAW / Path(j["out"]).name).exists():
            j["out"] = str(Path(j["out"]).parent / "staging" / Path(j["out"]).name)
        picked.append(j)
    Path(out).write_text(json.dumps(picked, indent=1, ensure_ascii=False) + "\n")
    print(f"{out}: {len(picked)} jobs, {sum('staging' in j['out'] for j in picked)} to staging")


def reject(key, why):
    name = file_of(key)
    src = STAGE / name if (STAGE / name).exists() else RAW / name
    stem = Path(name).stem
    n = next_n(stem)
    dst = REJ / f"{stem}.a{n}.png"
    shutil.move(src, dst)
    side = Path(str(src) + ".json")
    if side.exists():
        shutil.move(side, Path(str(dst) + ".json"))
    log(f"- {dst.name} (attempt {n}): {why}")
    print(f"{key} -> {dst.relative_to(RUNS)}")


def swap(key, why):
    name = file_of(key)
    staged = STAGE / name
    if not staged.exists():
        raise SystemExit(f"{key}: nothing staged at {staged}")
    raw = RAW / name
    copied = any(json.loads(p.read_text()).get("sha256") == json.loads(Path(str(raw) + ".json").read_text()).get("sha256")
                 for p in REJ.glob(raw.stem + ".a*.png.json")) if Path(str(raw) + ".json").exists() else False
    if raw.exists() and not copied:
        aside(key, why, move=True)
    elif raw.exists():
        raw.unlink()
        side = Path(str(raw) + ".json")
        if side.exists():
            side.unlink()
        if (MATTE / name).exists():
            (MATTE / name).unlink()
    shutil.move(staged, raw)
    if Path(str(staged) + ".json").exists():
        shutil.move(Path(str(staged) + ".json"), Path(str(raw) + ".json"))
    print(f"{key}: staged -> {raw.relative_to(RUNS)}")


if __name__ == "__main__":
    cmd, *rest = sys.argv[1:]
    if cmd == "aside":
        aside(rest[0], rest[1])
    elif cmd == "batch":
        batch(rest[0], rest[1:])
    elif cmd == "reject":
        reject(rest[0], rest[1])
    elif cmd == "swap":
        swap(rest[0], rest[1])
    else:
        raise SystemExit(__doc__)
