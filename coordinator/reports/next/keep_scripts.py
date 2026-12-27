"""The lab scripts worth keeping, copied under reports/next/kept/<game>, where save-all takes them along (it cuts ~/lab at 3 MB). Says what save-all would leave out."""
import importlib.util
import re
import shutil
from importlib.machinery import SourceFileLoader
from pathlib import Path

H, OUT = Path.home(), Path(__file__).parent / "kept"
RAW = H / "coordinator/keep/raw"
WANT = {
    "scp": [("lab/scp21/cc", ["main.cpp", "core.h", "quick.h", "search.h", "net.h", "pos.h", "rows.h", "n3.net", "cards.txt", "decks.txt", "def.par", "def.w", "r.sh", "bits.sh", "even.sh", "agg.py", "read.py"]),
            ("lab/scp-even2", ["rec.py", "proof.py", "cc/gen.py"]), ("lab/strong-scp", ["fitn.py", "fitj.py", "fitb.py", "fitp.py"])],
    "minecraft": [("/tmp/mcb", ["fit.py", "gen.py", "lab.py"]), ("lab/mc-even", ["lab.py", "read.py", "snap.sh"])],
    "finance": [("lab/finance-openings", ["game.py", "lab.py", "snap.sh", "table.py"])],
    "pokemon": [("lab/pk-even", ["sw.py", "duel.py", "read.py", "snap.sh"])],
    "clankers": [("lab/clankers-even", ["game.py", "build.sh"])],
    "cats": [("lab/cats15", ["duel.py"]), (RAW / "home/user/lab/cats-even", ["lab.h", "match.cpp", "dump.cpp", "diff.py", "agree.cpp", "agree.py"])],
    "kindling": [(RAW / "tmp/kinb", ["gen.py", "fit.py", "worths.py", "kinlab.py"]), (RAW / "tmp/kineven", ["even2.py", "need.py"])],
    "mtg": [("lab/sure-mtg", ["copies.py"]), ("lab/m15", ["laid.py"])],
    "draft": [("lab/dr15", ["klass.py"])],
    "yugioh": [("lab/ygo15/bot", ["match.py", "stands.py"])],
    "depths": [("/tmp/depthslevels", ["es2.py", "esfit.py", "pairs.py", "variants.py", "build.sh"]), ("/tmp/depthsbal", ["scale.json"])],
}
loader = SourceFileLoader("save_all", str(H / "coordinator/bin/save-all"))
source = Path(loader.path).read_text()
space = {"re": re, "__name__": "x"}
exec(source[source.index("SECRET = re.compile("):source.index("SAID:")] + source[source.index("def private("):source.index("def push(")], space)
missing = left = kept = 0
for game, folders in WANT.items():
    for folder, names in folders:
        for name in names:
            f = H / folder / name  # an absolute folder stays itself
            if not f.is_file():
                missing += 1
                print("missing", f)
                continue
            to = OUT / game / Path(folder).name / name.replace("snap.sh", "frozen.sh").replace("n3.net", "n3.net.txt").replace("def.par", "def.par.txt").replace("def.w", "def.w.txt").replace("/", "-")
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(f, to)
            text = re.sub(re.escape(str(H)) + r"\b", "~", to.read_text(errors="replace")).replace("worker", "worker").replace("$WORKERS", "$W").replace("$LEAD", "$LEAD").replace("$WORKERS", "$W")
            if why := space["private"](text):
                left += 1
                print("would be left out", to, why)
            kept += 1
print(kept, "copied,", missing, "missing,", left, "would be left out")
