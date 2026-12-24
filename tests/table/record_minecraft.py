"""Positions of Minecraft for the page's tests, out of matches played at random: ``python -m tests.table.record_minecraft``.

Few that differ: each has somebody who can strike in a way, or somebody who cannot be struck for a reason, that none before it has.
To be recorded anew when the board says something else.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from src.engine import minecraft_core as C
from src.table.games.minecraft import GAME
from tests.table.test_minecraft_play import SEATS, played_through

OUT = Path(__file__).resolve().parents[2] / "frontend/src/table/recorded/minecraft.json"


def what_is_new(game, own) -> set:
    w, found = game.world, set()
    stands = w.seats[1 - w.me].out
    for a in own:
        m = w.pieces.get(a.source)
        who = "you" if m is None else "inside" if m.lane is None else "climbs" if "climbs" in m.card.keys else "mob"
        why = re.sub(r"^.*(?= guards?| stands in)|forest|hills|cave", "", a.disabled_reason or "")
        what = (a.placement or "")[:-1] or "their player" * (a.targets[0] in SEATS) or ("inside" if w.pieces[a.targets[0]].inside else "mob")
        walled = a.placement and not a.disabled_reason and len(C.column(w, 1 - w.me, int(a.placement[-1]), who == "climbs"))
        found.add((who, what, why, walled, "home" if stands is None else "out") if what in ("base", "their player") else (who, what, why))
    return found


def main() -> None:
    seen, out = set(), []
    for game, moves in played_through(range(60)):
        own = [a for a in moves if a.kind in ("strike", "hit") and a.placement != "" and (a.placement or a.targets)]
        new = set() if game.world.ask else what_is_new(game, own) - seen
        if len(new) < 3:
            continue
        seen |= new
        board = GAME.board(game, SEATS[game.world.me])
        for side in ("you", "foe"):
            board[side] |= {"hand": [], "graveyard": []}
        stands = {p.id for p in game.world.pieces.values()} | {g for side in ("you", "foe") for g in board[side]["gear"].values()}
        board["cards"] = {k: {**c, "says": "", "text": ""} for k, c in board["cards"].items() if k in stands}
        told = [{"id": a.id, "kind": a.kind, "source": a.source, "targets": a.targets, "placement": a.placement, "why_not": a.disabled_reason}
                for a in moves if a.kind in ("strike", "hit", "step", "work", "mine", "end_turn")]
        out.append({"board": board, "moves": told})
    OUT.write_text("[\n" + ",\n".join(json.dumps(p, separators=(",", ":")) for p in out) + "\n]\n")
    print(len(out), "positions,", len(seen), "ways,", OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
