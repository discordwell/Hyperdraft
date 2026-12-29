"""The turns behind "never take a card back early", for whoever mends a bot's judgement.

    python scripts/school/taken_back.py RUN OUT.jsonl

One line a turn: how to stand the position up (``setup`` as ``src.table.game.Setup`` takes it, and ``moves``, the ids of every move made before it: ``Match.replay``), how many stones lie there, the best line that takes a card back
and the best that burns one (ids and words), and how each fared in the same deals: ``quick``, a few turns on and then the judge (60 deals), and ``whole``, matches played to the end by Regular on both sides (24). In wins of 100.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import run as school
from claims import Turn
from claims_hearthstone import CLAIMS
from measure import decisions

from src.table.match import Match

BANKS = {"bank": "any turn", "five": "five stones", "six": "six stones and more", "eight": "eight stones and more"}


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    folder, _ = school.open_run(sys.argv[1])
    claim, rows = next(c for c in CLAIMS if c.id == "back at all"), []
    for bank, name in BANKS.items():
        for path in sorted((folder / bank).glob("*.json")):
            turn = school.read(path)
            t, by = Turn(turn["board"], turn["foe"]), {}
            quick, whole = (json.loads(f.read_text()) if (f := path.with_suffix(end)).exists() else {} for end in (".fresh", ".end"))
            if not claim.when(t):
                continue
            for i, way in enumerate(turn["ways"]):
                does = claim.follows(t, way["moves"])
                if does is not None and (does not in by or way["first"] > turn["ways"][by[does]]["first"]):
                    by[does] = i
            if len(by) < 2 or not all(str(i) in known for i in by.values() for known in (quick, whole)):
                continue
            kept = school.read(folder / Path(*Path(turn["path"]).parts[-2:]))
            match = Match("taken back", school.setup_of(kept))
            before = next(len(match.log) - len(line) for n, (_, line) in enumerate(decisions(match, kept["log"])) if n == turn["n"])
            again = Match.replay("again", school.setup_of(kept), kept["log"][:before])
            if again.board(seat=again.guest) != turn["board"]:
                raise SystemExit(f"{path.name}: these moves do not lead there")
            back = turn["ways"][by[True]]["moves"]
            took = next(m for m in back if m["kind"] == "take" or m["id"].startswith("back+"))
            card = t.card(took["source"] or took["id"].split(":")[1])
            fares = lambda i: {"moves": [m["id"] for m in turn["ways"][i]["moves"]], "words": [m["label"] for m in turn["ways"][i]["moves"]],
                               "quick": round(100 * sum(quick[str(i)]) / len(quick[str(i)]), 1), "whole": round(100 * sum(whole[str(i)]) / len(whole[str(i)]), 1)}
            rows.append({"bank": name, "setup": kept["setup"], "moves": kept["log"][:before], "turn": t.board["turn"], "stones": len(t.you["hearth"]), "hand": len(t.you["hand"]),
                         "mana": t.you["mana"], "took": card.get("name"), "took_costs": card.get("cost"), "printed": card.get("printed_cost"), "back": fares(by[True]), "burn": fares(by[False])})
    Path(sys.argv[2]).write_text("\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n")
    print(f"{len(rows)} turns, {Path(sys.argv[2]).stat().st_size // 1000} KB")


if __name__ == "__main__":
    main()
