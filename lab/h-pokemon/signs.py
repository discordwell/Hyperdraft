import sys
sys.path.insert(0, "~/wt/h-pokemon")
from src.wiki import entries, render
from src.table.game import GAME_IDS
import re, inspect
names = [n for n in dir(render) if not n.startswith("__")]
import importlib
for g in GAME_IDS:
    try:
        m = importlib.import_module(f"src.wiki.{g}")
        e = entries.entries(m.build())
    except Exception as why:
        print(g, "?", repr(why)[:200]); continue
    for s in e["signs"]:
        if "to" in s: continue
        plain = lambda t: re.sub(r"\W+", " ", t.lower()).strip()
        rest = plain(s["line"]).replace(plain(s["under"]), "", 1).replace(plain(s["name"]), "", 1).strip()
        if rest: print(g, "|", s["name"], "|", s["line"])
    print(g, len(e["signs"]), sum("to" not in s for s in e["signs"]), "mistakes", len(e["mistakes"]), "hints cards", [len(p.get("begins", [])) for p in e["plans"]])
