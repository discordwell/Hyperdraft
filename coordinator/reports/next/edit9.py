from pathlib import Path

TREE = Path("~/wt/next")


def put(name, a, b):
    p = TREE / name
    t = p.read_text(encoding="utf-8")
    assert t.count(a) == 1, a
    p.write_text(t.replace(a, b), encoding="utf-8")


put("docs/cards/next.md", "| Is this bot better than that one, same deals, both seats |",
    "| How whole matches go on both levels: how even, how early they are decided, how often a card is played, whether a turn can go on for ever | `python scripts/table/count.py hearthstone --seconds 900` |\n"
    "| Is this bot better than that one, same deals, both seats |")
put("scripts/table/lead/README.md", "`scripts/yardstick.py` (which deck wins),", "`scripts/yardstick.py` (which deck wins), `scripts/table/count.py` (what whole matches say of a game's balance),")
