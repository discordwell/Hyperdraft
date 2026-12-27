"""The draft's fit on a few matches, writing into a folder of its own and not over the served ratings."""
import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

TREE, TO = Path("~/wt/next"), Path("/tmp/next-fit")
TO.mkdir(exist_ok=True)
subprocess.run([sys.executable, "scripts/cube/play.py", str(TO / "lines"), "--pods", "0:6", "--level", "regular", "--procs", "3"], cwd=TREE, check=True, stdout=subprocess.DEVNULL)
spec = importlib.util.spec_from_file_location("fit", TREE / "scripts/cube/fit.py")
fit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fit)
shutil.copy(fit.AI / "ratings.json", TO / "ratings.json")
before = json.loads((TO / "ratings.json").read_text())
fit.AI = TO
found = [TO / "lines"] if (TO / "lines").is_file() else sorted(TO.glob("lines*"))
matches = [m for f in found for m in fit.lines([str(f)])]
print(len(matches), "matches; hands", {len(o) - 20 for m in matches for o in m["order"]}, "turns", sorted(m["turns"] for m in matches)[::8])
fit.ratings([str(f) for f in found])
after = json.loads((TO / "ratings.json").read_text())
print("largest change", max(abs(after[n] - before[n]) for n in before), "of", len(before))
