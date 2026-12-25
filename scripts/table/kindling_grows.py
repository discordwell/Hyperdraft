"""Positions of played Kindling matches in which somebody can grow, for the page test that whoever can grow is seen without a pointer
(``frontend/src/table/games/kindling/promises.test.tsx``). One of each kind is kept: who of yours can grow, who of theirs, who was fed last this
turn, and how large the ones in front are.

    python scripts/table/kindling_grows.py    writes frontend/src/table/recorded/kindling-grows.json anew
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from scripts.table.ends import played  # noqa: E402

HERE = Path(__file__).resolve().parents[2] / "frontend/src/table/recorded/kindling-grows.json"
MATCHES, MOST = 12, 14


def ready(board: dict[str, Any], who: str) -> list[str]:
    side = board[who]
    return [id for id in (side["front"], *side["bench"]) if id and any(b["ready"] for b in board["cards"][id].get("can_become") or ())]


def bare(board: dict[str, Any]) -> dict[str, Any]:
    """The creatures of the board, without the words on them, and without the hand and the piles."""
    lie = {id for who in ("you", "foe") for id in (board[who]["front"], *board[who]["bench"])}
    forms = {b["form"] for id in lie for b in (board["cards"].get(id) or {}).get("can_become") or ()}
    told = lambda card: {k: v for k, v in card.items() if k not in ("text", "across", "says", "marks")}
    return {**board, "you": {**board["you"], "used": [], "ghosts": [], "hand": []}, "foe": {**board["foe"], "used": [], "ghosts": []}, "cards": {id: told(c) for id, c in board["cards"].items() if id in lie | forms}}


def positions() -> dict[str, Any]:
    kept: dict[str, Any] = {}
    for seed in range(1, MATCHES + 1):
        page, beats = played("kindling", seed), []
        for step in page["steps"] if page else ():
            board, begins = step["board"], [n for n, b in enumerate(step["beats"]) if b["kind"] == "turn"]
            beats = step["beats"][begins[-1]:] if begins else beats + step["beats"]
            if board["whose"] != "you" or board["deciding"] != "main":
                continue
            can = {who: ready(board, who) for who in ("you", "foe")}
            fed = next((b.get("to") or b["id"] for b in reversed(beats) if b["kind"] in ("feed", "light")), None)
            size = lambda who: board["cards"][board[who]["front"]]["size"]
            where = lambda who: " and ".join(filter(None, ["front" * (board[who]["front"] in can[who]), "bench" * any(id in can[who] for id in board[who]["bench"])])) or "nobody"
            other = fed is not None and fed not in can["you"]
            if can["you"] or can["foe"]:
                kept.setdefault(f"yours: {where('you')}, theirs: {where('foe')}, {'another' if other else 'none other'} fed last, {size('you')} in front",
                                {"board": bare(board), "beats": [b for b in beats if b["kind"] in ("turn", "feed", "light", "front", "grow")], "can": can})
    return dict(list(kept.items())[:MOST])


if __name__ == "__main__":
    rows = positions()
    HERE.write_text("{\n" + ",\n".join(f"{json.dumps(name)}: {json.dumps(it, separators=(',', ':'), sort_keys=True)}" for name, it in rows.items()) + "\n}\n")
    print(len(rows), "positions,", HERE.stat().st_size, "bytes", *rows, sep="\n")
