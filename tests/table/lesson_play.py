"""Plays a game's first lesson (``frontend/src/table/games/<id>/lesson.json``) on the real rules, as somebody does who follows it.

``frontend/src/table/lesson-steps.ts`` says what the file holds and reads it for the page; ``meets`` here reads an act the same way.
Rules and decks change; when a lesson no longer holds, look for a deal in which it does:

    python -m tests.table.lesson_play kindling [how many seeds]
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any, Iterable, Optional

from src.table.game import Setup, table_game
from src.table.match import Match
from tests.client import client_source

GAMES = Path(__file__).resolve().parents[2] / "frontend" / "src" / "table" / "games"
LETS = 2  # turns of yours in which you do other things than the step says, before the lesson ends itself (``lesson-steps.ts``)
ENDS = ("end_turn", "end", "pass", "done")


def lesson_of(game: str) -> dict[str, Any]:
    return json.loads(client_source(f"games/{game}/lesson.json"))


def taught() -> list[str]:
    return sorted(p.parent.name for p in GAMES.glob("*/lesson.json"))


def _listed(one: Any) -> list[str]:
    return one if isinstance(one, list) else [one]


def _at(board: dict[str, Any], path: str) -> Any:
    here: Any = board
    for key in path.split("."):
        if isinstance(here, (list, tuple)):
            here = len(here) if key == "length" else here[int(key)] if key.isdigit() and int(key) < len(here) else None
        else:
            here = here.get(key) if isinstance(here, dict) else None
    return here


def true(told: dict[str, Any], board: dict[str, Any]) -> bool:
    """Whether the board is as a line says it is (``if``); of a number it wants that many or more."""
    stands = [(_at(board, path), want) for path, want in told.get("if", {}).items()]
    return all(type(here) is int and here >= want if type(want) is int else here == want for here, want in stands)


def _is(what: str, id: Optional[str], boards: Iterable[dict[str, Any]]) -> bool:
    if id is None:
        return False
    for board in boards:
        if re.match(r"(you|foe)\.", what):
            here = _at(board, what)
            if id in (here if isinstance(here, (list, tuple)) else [here]):
                return True
        elif board["cards"].get(id, {}).get("name") == what:
            return True
    return False


def meets(act: dict[str, Any], did: Any, boards: list[dict[str, Any]], by: str = "you") -> bool:
    """Whether a move or a step is what ``act`` asks for; what it does not name may be anything."""
    if by != act.get("by", "you") or ("kind" in act and did.kind not in _listed(act["kind"])):
        return False
    if "came" in act and (beats := getattr(did, "beats", None)) is not None and not any(b.get("what") == act["came"] for b in beats):
        return False
    if "card" in act and not any(_is(card, did.source, boards) for card in _listed(act["card"])):
        return False
    if "at" not in act:
        return True
    spot = did.placement
    return any(any(_is(at, t, boards) for t in did.targets) or (spot is not None and (
        spot == at or (at.endswith("*") and spot.startswith(at[:-1])) or _is(at, re.sub(r"^[^_/:]*[_/:]", "", spot), boards)))
        for at in _listed(act["at"]))


def sit(game: str, level: str, seed: Optional[int] = None) -> Match:
    """The match a lesson is given in, dealt as the server deals it, with what is done before it begins."""
    rules, lesson = table_game(game), lesson_of(game)
    seed = lesson["seed"] if seed is None else seed
    you, foe = (lesson["decks"]["you"], lesson["decks"]["foe"]) if "decks" in lesson else rules.first_match()
    mine, theirs = rules.seat_for(you), rules.seat_for(foe)
    at = mine if mine is not None else 1 - theirs if theirs is not None else seed % 2
    match = Match(f"lesson-{game}-{level}", Setup(game, (you, foe) if at == 0 else (foe, you), at, level, seed))
    for act in lesson.get("before", []):
        wait(match)
        match.act(next(m.id for m in match.legal() if not m.disabled_reason and meets(act, m, [match.board()])))
    wait(match)
    return match


def wait(match: Match) -> None:
    while match.bot_to_move:
        match.foe_step()


def tried(want: dict[str, Any], did: Any, boards: list[dict[str, Any]]) -> bool:
    """Whether a step that waits for what comes of a move was followed, though something else came of it."""
    return "came" in want["do"] and any(meets({k: v for k, v in one["do"].items() if k != "came"}, did, boards) for one in (want, *want.get("else", [])))


def says(lesson: dict[str, Any], at: int, board: dict[str, Any], open_moves: list[Any]) -> tuple[str, list[Any]]:
    """What the lesson says at step ``at`` on this board, and the moves it means by it: none when it says ``later``."""
    want = lesson["steps"][at]
    return next(((one["say"], fits) for one in (want, *want.get("else", []), *lesson.get("else", []))
                 if true(one, board) and ("beside" not in one or any(meets(one["beside"], m, [board]) for m in open_moves))
                 and (fits := [m for m in open_moves if meets(one["do"], m, [board])])), (lesson["later"], []))


def play(game: str, level: str, seed: Optional[int] = None, say=lambda *_: None, choose=lambda fits: fits[0]) -> Optional[str]:
    """Follow the lesson to its end: None when it holds, or what was in the way. ``choose``: among the moves it means."""
    lesson, match = lesson_of(game), sit(game, level, seed)
    at, seen, turns = 0, len(match.steps), set()
    while True:
        wait(match)
        while seen < len(match.steps):
            step = match.steps[seen]
            say(f"      {step.by}: {step.label}")
            want = lesson["steps"][at] if at < len(lesson["steps"]) else {"do": {"kind": []}}
            if any(meets(act, step, [match.steps[seen - 1].board, step.board], step.by) for act in (want["do"], *want.get("or", []))):
                at += 1
                turns.clear()
            elif step.by == "you" and match.steps[seen - 1].board.get("active") != "foe" and not tried(want, step, [match.steps[seen - 1].board, step.board]):
                turns.add(match.steps[seen - 1].board["turn"])
            seen += 1
        if at == len(lesson["steps"]):
            return None
        want = lesson["steps"][at]
        if len(turns) > LETS:
            return f"nothing to do for step {at + 1}: {want['say']}"
        if match.ended:
            return f"the match is over before step {at + 1}: {want['say']}"
        open_moves = [m for m in match.legal() if not m.disabled_reason]
        told, fits = says(lesson, at, match.board(), open_moves)
        if not fits:
            fits = [m for m in open_moves if m.kind in ENDS] or open_moves[-1:]
        say(f"  ({at + 1}) {told}   [{len(fits)} moves]")
        refused = match.act(choose(fits).id)
        if refused:
            return f"step {at + 1} is refused: {refused}"


def find(game: str, most: int) -> None:
    held = []
    for seed in range(1, most + 1):
        if all(play(game, level, seed) is None for level in ("regular", "hard")):
            held.append(seed)
            print(seed, flush=True)
    print(f"{len(held)} of {most}")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2].startswith("="):  # one deal, told
        for level in ("regular", "hard"):
            print(level, play(sys.argv[1], level, int(sys.argv[2][1:]), print))
    else:
        find(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 60)
