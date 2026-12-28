import sys, importlib
sys.path.insert(0, "~/wt/h-pokemon")
from src.wiki import entries, hints
from src.table.game import GAME_IDS
import src.wiki as W
for g in GAME_IDS:
    wiki = importlib.import_module(f"src.wiki.{g}").build()
    if not wiki.hints: wiki = wiki.model_copy(update={"hints": hints.read(g)})
    e = entries.entries(wiki)
    print(g, [m.get("pic") for m in e["mistakes"]], [len(p.get("begins", [])) for p in e["plans"]], sum(not s["line"] for s in e["signs"]))
