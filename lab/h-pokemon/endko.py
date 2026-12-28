"""What the board says of the attacks once a match is over."""
import json, sys
from pathlib import Path
sys.path.insert(0, "~/wt/h-pokemon")
from src.table import store
folder = Path("/tmp/hd-table-8420")
for f in sorted(folder.glob("*.json")):
    try:
        m = store.load(f.stem, folder)[0]
    except Exception as e:
        continue
    if m is None or m.setup.game != "pokemon" or not m.board()["phase"] == "over":
        continue
    b = m.board()
    for who, other in (("you", "foe"), ("foe", "you")):
        a = b[who]["active"]
        if a:
            print(f.stem, who, b["cards"][a]["name"], "against", b[other]["active"], [(x["name"], x.get("knocks_out")) for x in b["cards"][a].get("attacks", [])])
