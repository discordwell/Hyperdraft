#!/usr/bin/env python3
"""finals.py drawn for some poses only: a folder of links to those finals and their idles with a trimmed manifest.

  drawn_some.py FINALS_DIR WORK_DIR id:pose [id:pose ...]   (one JSON line per pose, as finals.py drawn)
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

final, work, specs = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
shutil.rmtree(work, ignore_errors=True); work.mkdir(parents=True)
man = json.loads((final / "manifest.json").read_text())
want = {}
for s in specs:
    cid, pose = s.split(":"); want.setdefault(cid, ["idle"]).append(pose)
man["characters"] = {c: {**man["characters"][c], "poses": p} for c, p in want.items()}
(work / "manifest.json").write_text(json.dumps(man))
for c, poses in want.items():
    for p in poses:
        for ext in (".webp", ".png"):
            f = final / f"char.{c}.{p}{ext}"
            if f.exists():
                os.symlink(f, work / f.name)
tools = Path(__file__).resolve().parents[5] / "yard" / "tools" / "art" / "finals.py"
subprocess.run([sys.executable, str(tools), "drawn", str(work)], check=True)
