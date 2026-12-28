"""oracle.py   the desk player's match up to the thieves' Counterfeit Oracle, cut before it: prints ids, and what each entry was."""
import json, sys, uuid
from pathlib import Path
sys.path.insert(0, "~/wt/h-scp")
from src.table import store
from src.table.match import Match
src = Path.home() / "hands/matches/9ca6753b4a5c4fbf.json"
setup, rec = store.setup_of(src.stem, src.parent), json.loads(src.read_text())
m = Match.replay("0" * 16, setup, rec["log"][:88])
for i, s in enumerate(m.steps[-7:]): print(s.n if hasattr(s, "n") else i, getattr(s, "label", s) if not isinstance(s, dict) else s.get("label"))
print(rec["log"][82:88])
