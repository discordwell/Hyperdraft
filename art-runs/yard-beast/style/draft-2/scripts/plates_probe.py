"""Read the drawn plates' edges where figures stand (measure.py's plate edges), to keep the ground quiet.

  python3 plates_probe.py
"""
import importlib.util
from pathlib import Path

import kit as K

REPO = Path(__file__).resolve().parents[5]
spec = importlib.util.spec_from_file_location("m", REPO / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)
OUT = Path(__file__).resolve().parent.parent / "drawn"
for n in ("cells", "offices", "yard", "block"):
    p = OUT / f"bg.{n}.fight.png"
    K.plate(n).save(p)
    r = M.measure({"path": str(p), "kind": "plate"})
    print(n, "band", round(100 * r["edges"]["edge_share_band"], 2), "plate", round(100 * r["edges"]["edge_share"], 2), "chroma", round(r["colour"]["chroma"], 1))
