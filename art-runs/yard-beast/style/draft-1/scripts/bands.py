#!/usr/bin/env python3
"""Each picture's hue bands, red plus orange, near-black and chroma, read with the art check's own measure.py.

  bands.py PICTURE ...      one line a picture: the bands over 1% of its pixels
"""
import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location("m", Path(__file__).resolve().parents[5] / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)

for p in sys.argv[1:]:
    kind = "figure" if Path(p).name.startswith(("char.", "person.", "sheet.", "bust.")) else "picture"
    r = M.measure({"path": p, "kind": kind})
    c = r["colour"]
    bands = ", ".join(f"{b} {v * 100:.1f}" for b, v in sorted(c["bands"].items(), key=lambda kv: -kv[1]) if v >= 0.01)
    print(f"{Path(p).stem:28s} r+o {100 * (c['bands']['red'] + c['bands']['orange']):4.1f}  black {100 * c['black']:4.1f}  chroma {c['chroma']:5.1f}  sat {100 * c['saturated']:4.1f}  | {bands}")
