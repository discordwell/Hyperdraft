"""mk.py <critic's match file or id> <k> <new id 16 hex> [port]: that match as it stood after k moves, on my server, the other side playing on as it did."""
import json, os, sys, glob
sys.path.insert(0, "~/wt/cats"); from pathlib import Path
from src.table.match import Match; from src.table import store
f = sys.argv[1] if os.path.exists(sys.argv[1]) else glob.glob(f"~/lab/*/**/{sys.argv[1]}*.json", recursive=True)[0]
d = json.load(open(f)); k, new, port = int(sys.argv[2]), sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else "8791"
m = Match.replay(new, store._setup(d), d["log"][:k]); folder = Path(f"/tmp/hd-table-{port}"); 
for old in folder.glob(new + ".*"): old.unlink()
store.save(m, folder); json.dump(d["log"], open(f"/tmp/cats12-script/{new}.json", "w"))
print(new, "round", m.now.game.round, "mover", m.mover, m.setup.seats if hasattr(m.setup, 'seats') else '', d["log"][k:k + 4])
