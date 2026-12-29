"""Plays a game's first lesson (``frontend/src/table/games/<id>/lesson.json``) on the real rules, as somebody does who follows it.

``frontend/src/table/lesson-steps.ts`` says what the file holds and reads it for the page; ``meets`` here reads an act the same way.
Rules and decks change; when a lesson no longer holds, look for a deal in which it does:

    python -m tests.table.lesson_play kindling [how many seeds, or "61-200" [your deck, theirs]]

It says how many matches are won from each such deal, for a newcomer should win the match of a tutorial: three of four when Regular's bot
plays on for them where the lesson ends. ``won`` counts that for the lesson as it stands, ``first`` for the pairing that stands at the
door, from the first card on.

    python -m tests.table.lesson_play kindling won 40 [your deck, theirs]
    python -m tests.table.lesson_play kindling first 40 [your deck, theirs]
"""
from __future__ import annotations

import json
import random
import re
import sys
from functools import lru_cache
from pathlib import Path
from typing import Any, Iterable, Optional

from src.ai.core.fork import fork
from src.table.game import Setup, table_game
from src.table.ids import Counter, counted
from src.table.match import Match
from src.table.patience import on_the_clock
from tests.client import client_source

GAMES = Path(__file__).resolve().parents[2] / "frontend" / "src" / "table" / "games"
LETS = 2  # turns of yours in which you do other things than the step says, before the lesson ends itself (``lesson-steps.ts``)
ENDS = ("end_turn", "end", "pass", "done")
ASKED = "Answer this as you like."  # over a question that the lesson has no line for (``lesson-steps.ts``)


@lru_cache(maxsize=None)  # as it was when a long count began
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
    """Whether the board is as a line says it is (``if``); of a number it wants that many or more, of 0 none."""
    stands = [(_at(board, path), want) for path, want in told.get("if", {}).items()]
    return all(type(here) is int and (here >= want if want else here == 0) if type(want) is int else here == want for here, want in stands)


def card_of(board: dict[str, Any], source: Optional[str]) -> dict[str, Any]:
    """The card a move is made with: an attack or an ability of it has an id of its own ("b26:ability")."""
    return board["cards"].get(source) or board["cards"].get(str(source).split(":")[0]) or {}


def _is(what: str, id: Optional[str], boards: Iterable[dict[str, Any]]) -> bool:
    if id is None:
        return False
    for board in boards:
        if re.match(r"(you|foe|points)\.", what):
            here = _at(board, what)
            if id in (here if isinstance(here, (list, tuple)) else [here]):
                return True
        elif card_of(board, id).get("name") == what:
            return True
    return False


def meets(act: dict[str, Any], did: Any, boards: list[dict[str, Any]], by: str = "you", it: Optional[str] = None) -> bool:
    """Whether a move or a step is what ``act`` asks for; what it does not name may be anything. ``it``: the card the step before was done with."""
    if by != act.get("by", "you") or ("kind" in act and did.kind not in _listed(act["kind"])):
        return False
    if "came" in act and (beats := getattr(did, "beats", None)) is not None and not any(b.get("what") == act["came"] for b in beats):
        return False
    if "card" in act and not any((it is not None and did.source == it) if card == "it" else _is(card, did.source, boards) for card in _listed(act["card"])):
        return False
    if "at" not in act:
        return True
    spot = did.placement
    return any(any(_is(at, t, boards) for t in did.targets) or (spot is not None and (
        spot == at or (at.endswith("*") and spot.startswith(at[:-1])) or any(_is(at, there, boards) for there in (spot, re.sub(r"^[^_/:]*[_/:]", "", spot)))))
        for at in _listed(act["at"]))


def sit(game: str, level: str, seed: Optional[int] = None, decks: Optional[tuple[str, str]] = None) -> Match:
    """The match a lesson is given in, dealt as the server deals it, with what is done before it begins. ``decks``: yours and theirs, to try others."""
    rules, lesson = table_game(game), lesson_of(game)
    seed = lesson["seed"] if seed is None else seed
    you, foe = decks or ((lesson["decks"]["you"], lesson["decks"]["foe"]) if "decks" in lesson else rules.first_match())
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


def _named(board: dict[str, Any], is_: Any) -> str:
    return board["cards"][is_]["name"] if is_ in board["cards"] else str(is_)


def heeded(want: dict[str, Any], did: Any, boards: list[dict[str, Any]], it: Optional[str] = None) -> bool:
    """Whether a step was what the lesson said, though it did not finish anything: what comes first, or a move that something else came of."""
    said = [*([want] if "came" in want["do"] else []), *want.get("else", [])]
    return any(true(one, boards[0]) and meets({k: v for k, v in one["do"].items() if k != "came"}, did, boards, it=it) for one in said)


def says(lesson: dict[str, Any], at: int, board: dict[str, Any], open_moves: list[Any], it: Optional[str] = None) -> tuple[str, list[Any]]:
    """What the lesson says at step ``at`` on this board, and the moves it means by it: none when it says ``later``."""
    want = lesson["steps"][at]
    for one in (want, *want.get("else", []), *lesson.get("else", [])):
        if not true(one, board) or ("beside" in one and not any(meets(one["beside"], m, [board]) for m in open_moves)):
            continue
        fits, said = [m for m in open_moves if meets(one["do"], m, [board], it=it)], one["say"]
        if fits and "{card}" in said:
            fits = [m for m in fits if m.source == fits[0].source]
            said = said.replace("{card}", card_of(board, fits[0].source)["name"])
        if fits:
            return re.sub(r"\{([^}]+)\}", lambda path: _named(board, _at(board, path[1])), said), fits
    return lesson["later"] if any(m.kind.startswith("end") for m in open_moves) else ASKED, []


def play(game: str, level: str, seed: Optional[int] = None, say=lambda *_: None, choose=lambda fits: fits[0], sat=lambda _: None,
         decks: Optional[tuple[str, str]] = None, sense=None) -> Optional[str]:
    """Follow the lesson to its end: None when it holds, or what was in the way. ``choose``: among the moves it means; ``sat`` is given the match;
    ``sense`` is asked first, with the match, those moves (or all there are when it says to do as one likes) and the line: a move, or None."""
    lesson, match = lesson_of(game), sit(game, level, seed, *([decks] if decks else []))
    sat(match)
    at, seen, turns, it = 0, len(match.steps), set(), None
    while True:
        wait(match)
        while seen < len(match.steps):
            step = match.steps[seen]
            say(f"      {step.by}: {step.label}")
            want = lesson["steps"][at] if at < len(lesson["steps"]) else {"do": {"kind": []}}
            if any(meets(act, step, [match.steps[seen - 1].board, step.board], step.by, it) for act in (want["do"], *want.get("or", []))):
                at, it = at + 1, step.source or it
                turns.clear()
            elif step.by == "you" and match.steps[seen - 1].board.get("active") != "foe" and not heeded(want, step, [match.steps[seen - 1].board, step.board], it):
                turns.add(match.steps[seen - 1].board["turn"])
            seen += 1
        if at == len(lesson["steps"]):
            return None
        want = lesson["steps"][at]
        if len(turns) > want.get("lets", LETS):
            return f"nothing to do for step {at + 1}: {want['say']}"
        if match.ended:
            return f"the match is over before step {at + 1}: {want['say']}"
        open_moves = [m for m in match.legal() if not m.disabled_reason]
        told, fits = says(lesson, at, match.board(), open_moves, it)
        move = sense(match, fits or open_moves, told) if sense else None
        if not fits:
            fits = [m for m in open_moves if m.kind in ENDS] or open_moves[-1:]
        say(f"  ({at + 1}) {told}   [{len(fits)} moves]")
        refused = match.act((move or choose(fits)).id)
        if refused:
            return f"step {at + 1} is refused: {refused}"


def played_on(match: Match, seed: int, slips: float = 0.0) -> tuple[bool, int]:
    """Whether the person's side wins ``match`` when Regular's bot takes it over where it stands, and the turn it ends in. ``slips``: the share
    of its moves that are any other one instead, as a newcomer's are."""
    rng = random.Random(seed)
    rules, port, you = match.rules, match.rules.port, match.you
    game, bots = fork(match.game), {**match.bots, you: on_the_clock(match.rules.bot(you, match.setup.decks[match.setup.you], "regular", seed), match.patience)}
    getattr(getattr(game, "state", None), "_mtg_port", {}).get("people", {}).pop(you, None)  # Magic asks a person more than it asks a bot
    with counted(match.ids):
        while port.outcome(game) is None and (d := port.decision(game)) is not None:
            if d.seat == you:
                match.patience.begin()
            move = bots[d.seat].decide(game, d, port)
            if d.seat == you and rng.random() < slips:
                move = rng.choice([m for m in port.legal(game, d) if not m.disabled_reason])
            port.apply(game, move)
    over = port.outcome(game)
    return over is not None and over.winner == you, rules.board(game, you)["turn"]


def after_lesson(game: str, n: int, seed: Optional[int] = None, decks: Optional[tuple[str, str]] = None, slips: float = 0.0) -> tuple[bool, int, Optional[str]]:
    """Do what the lesson says, the way Regular's bot would where it leaves that open, and play on as Regular does: whether that wins, in which
    turn, and what was in the way."""
    sat: list[Match] = []

    def sense(match: Match, moves: list[Any], _: str) -> Optional[Any]:
        rules = match.rules
        bot = on_the_clock(rules.bot(match.you, match.setup.decks[match.setup.you], "regular", n), match.patience)
        with counted(Counter(1 << 24)):
            would = bot.decide(match.game, rules.port.decision(match.game), rules.port).id
        return next((m for m in moves if m.id == would), None)

    why = play(game, "regular", seed, choose=random.Random(n).choice, sat=sat.append, decks=decks, sense=sense)
    match = sat[0]
    return (match.ended.winner == match.you, match.board()["turn"], why) if match.ended else (*played_on(match, n, slips), why)


def from_the_door(game: str, n: int, decks: Optional[tuple[str, str]] = None) -> tuple[bool, int, None]:
    """A first match from the door, both sides played as Regular does."""
    rules = table_game(game)
    you, foe = decks or rules.first_match()
    mine = rules.seat_for(you)
    at = n % 2 if mine is None else mine
    return *played_on(Match(f"first-{n}", Setup(game, (you, foe) if at == 0 else (foe, you), at, "regular", 1000 + n)), n), None


def won(game: str, times: int, first: bool = False, decks: Optional[tuple[str, str]] = None) -> None:
    """How often the tutorial's match is won by who does what the lesson says, or a first match from the door."""
    wins, turns = 0, []
    for n in range(times):
        good, turn, why = from_the_door(game, n, decks) if first else after_lesson(game, n, None, decks)
        wins += good
        turns.append(turn)
        print(f"{n + 1:3} {'won ' if good else 'lost'} in turn {turn:3}  {wins} of {n + 1}{'  ' + why if why else ''}", flush=True)
    print(f"{game}: {wins} of {times} won, the middle one in turn {sorted(turns)[times // 2]}")


def find(game: str, seeds: str, decks: Optional[tuple[str, str]] = None, tries: int = 12) -> None:
    """Deals in which the lesson can be followed and three of four matches are won: by Regular's bot from where the lesson
    ends, and by one that makes every sixth move at random. The second number says how much the deal forgives."""
    first, _, last = seeds.rpartition("-")
    held = 0
    for seed in range(int(first or 1), int(last) + 1):
        if play(game, "regular", seed, decks=decks) is not None:
            continue
        held += 1
        if sum(after_lesson(game, n, seed, decks)[0] for n in range(4)) < 3:
            continue
        whole, some = (sum(after_lesson(game, n, seed, decks, slips)[0] for n in range(tries)) for slips in (0.0, 1 / 6))
        if whole * 4 >= tries * 3:
            print(f"{seed}: {whole} and {some} of {tries} won", flush=True)
    print(f"{held} of the deals {seeds} can be followed")


if __name__ == "__main__":
    game, *more = sys.argv[1:]
    decks = (more[-2], more[-1]) if len(more) > 2 else None  # others than those it is given with: yours, theirs
    if more and more[0].startswith("="):  # one deal, told
        print(play(game, "regular", int(more[0][1:]), print, decks=decks))
    elif more and more[0] in ("won", "first"):
        won(game, int(more[1]) if len(more) > 1 else 40, more[0] == "first", decks if len(more) > 3 else None)
    else:
        find(game, more[0] if more else "60", decks)
