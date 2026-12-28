"""ended.py   every match on my server that is over: who won, which side I play, how many cards the other one holds."""
import json, sys
from pathlib import Path
sys.path.insert(0, "~/wt/h-scp")
from src.table import store
from src.table.match import Match
for f in sorted(Path("/tmp/hd-table-8414").glob("*.json"), key=lambda f: -f.stat().st_mtime)[:80]:
    try:
        setup = store.setup_of(f.stem, f.parent)
        if setup.game != "scp": continue
        x = Match.replay(f.stem, setup, json.loads(f.read_text())["log"]); s = x.now.game.site
        if s.over: print(f.stem, "you", x.you, "over", s.over, "round", (s.turn + 1) // 2, "hands", [len(h) for h in s.hand], "crew", len(s.table[1]))
    except Exception as e: print(f.stem, type(e).__name__, str(e)[:80])
