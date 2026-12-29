"""What a run of the school is, and how it lies on the disk.

A run is a folder with ``run.json`` (``Run``) and one folder a learner, ``<way>-<n>``. A learner's folder holds, for its match k,
``k.json`` (the match: its setup, every move, how it ended), ``k.said.jsonl`` (what the model read, thought and did; one file for
each time it sat down) and ``k.page.md`` (its page as it stood after match k; ``0.page.md`` is one it was given) and, if it keeps a list of beliefs, ``k.beliefs.json``. A match can be stood up again from its moves
alone, so everything else (what each turn cost, what the page showed) is worked out afterwards.

The rules are those of ``HANDS/school/rules``: a folder built by ``BUILD=1 scripts/table/lead/serve.sh`` (the link is laid by ``play.py``), four times
as fast as this tree's own and the same however the tree changes meanwhile. Without it this tree's are taken.
``SCHOOL_RULES`` names another such folder for one run: matches of one run are all played under the same rules.
"""
from __future__ import annotations

import json
import os
import sys
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Iterator, Optional

TREE = Path(__file__).resolve().parents[2]
HANDS = Path(os.environ.get("HANDS") or Path.home() / "hands")
HOME = Path(os.environ.get("SCHOOL") or HANDS / "school")
RULES = Path(os.environ["SCHOOL_RULES"]) if os.environ.get("SCHOOL_RULES") else (HOME / "rules").resolve() if (HOME / "rules").exists() else TREE
sys.path.insert(0, str(RULES))

from src.table.game import Setup, table_game  # noqa: E402
from src.table.match import Match  # noqa: E402

LISTS = ("review", "practice", "pointed", "shown")  # the ways whose page is a list of beliefs, changed one by one
PAGE = 6000  # characters a page may have: one sheet, written small
KEEPS = {"none": False, "notes": True, "review": True, "practice": True, "pointed": True, "shown": True, "taught": False}  # the ways, and whether the learner writes a page


@dataclass
class Run:
    """``foes`` take turns across the table, each from both seats, so four matches in a row are one round. Learner n of any way meets
    the same deals as learner n of any other."""

    game: str
    deck: str
    foes: list[str]
    level: str = "hard"
    model: str = "claude-sonnet-5-6"
    effort: str = "low"
    seed: int = 1
    models: dict[str, list[str]] = field(default_factory=dict)  # a way under another name with a model and effort of its own: {"strong": ["review", "claude-opus-5-6", "low"]}

    def way(self, name: str) -> tuple[str, str, str]:
        """The way a learner called ``name`` learns in, its model and its effort."""
        way, model, effort = self.models.get(name, [name, self.model, self.effort])
        return way, model, effort

    def setup(self, learner: int, k: int) -> Setup:
        """The deal of learner ``learner``'s match ``k``, both counted from 1."""
        foe, first = self.foes[k % len(self.foes)], (k // len(self.foes)) % 2
        rules = table_game(self.game)
        own, theirs = rules.seat_for(self.deck), rules.seat_for(foe)
        at = own if own is not None else 1 - theirs if theirs is not None else first
        return Setup(self.game, (self.deck, foe) if at == 0 else (foe, self.deck), None, self.level, 100_000 * self.seed + 1000 * learner + k, {}, at)


def write(path: Path, text: str) -> None:
    """All of it or nothing: a machine may go at any time."""
    path.parent.mkdir(parents=True, exist_ok=True)
    half = path.with_name(path.name + ".half")
    half.write_text(text)
    half.replace(path)


def open_run(name: str) -> tuple[Path, Run]:
    folder = HOME / name
    return folder, Run(**json.loads((folder / "run.json").read_text()))


def make_run(name: str, run: Run) -> Path:
    """The folder of a new run; one that is there has to be of the same kind."""
    folder = HOME / name
    if (folder / "run.json").exists():
        there = open_run(name)[1]
        changed = {k: (v, asdict(run)[k]) for k, v in asdict(there).items() if v != asdict(run)[k] and k != "models"}
        if changed:
            raise SystemExit(f"{name} is another run: {changed}")
        run.models = {**there.models, **run.models}
    write(folder / "run.json", json.dumps(asdict(run), indent=1))
    return folder


# ── one match ────────────────────────────────────────────────────────────────
def no_clock(match: Match) -> Match:
    """The bots think as far as they are told and not as long: the same moves lead to the same answers, however full the machine is."""
    for bot in match.bots.values():
        if hasattr(bot, "clock"):
            bot.clock = None
    return match


def keep(path: Path, match: Match, **more: Any) -> None:
    over = match.ended
    write(path, json.dumps({"setup": asdict(match.setup), "log": match.log, "faults": match.faults, "over": None if over is None else {
        "won": None if over.winner is None else over.winner == match.guest, "cause": over.cause}, **more}))


def read(path: Path) -> Optional[dict[str, Any]]:
    return json.loads(path.read_text()) if path.exists() else None


def setup_of(kept: dict[str, Any]) -> Setup:
    return Setup(**{**kept["setup"], "decks": tuple(kept["setup"]["decks"])})


def stand_up(path: Path) -> Match:
    kept = read(path)
    return no_clock(Match.replay(path.stem, setup_of(kept), kept["log"]))


def turn_of(board: dict[str, Any]) -> tuple[int, str]:
    """Which turn it is and whose, "you" or "foe": each game's board says it in its own words."""
    return board.get("turn", 0), next((board[word] for word in ("whose_turn", "turn_of", "active", "whose") if board.get(word) in ("you", "foe")), "you")


#: The words by which a board says that the first hand is still being chosen.
STARTS = {"phase": ("mulligan", "setup"), "deciding": ("open", "mulligan")}


def starting(board: dict[str, Any]) -> bool:
    return any(board.get(word) in these for word, these in STARTS.items())


def beliefs(learner: Path, k: int) -> list[dict[str, Any]]:
    """The page of a learner who keeps a list, as it stood after match ``k``."""
    kept = read(learner / f"{k}.beliefs.json")
    return kept["beliefs"] if kept else []


def as_page(listed: list[dict[str, Any]]) -> str:
    """The list as its owner reads it."""
    said = []
    for b in listed:
        said.append(f"{b['number']}. {b['believe']}")
        said += [f"   {word}: {b[part]}" for part, word in (("speaks_for", "For"), ("against", "Against"), ("try_next", "To try")) if b.get(part)]
    return "\n".join(said) + "\n"


def learners(folder: Path) -> list[Path]:
    return sorted(p for p in folder.iterdir() if p.is_dir() and p.name.rpartition("-")[2].isdigit())


def matches(learner: Path) -> Iterator[tuple[int, Path, dict[str, Any]]]:
    """Its finished matches in order."""
    for path in sorted((p for p in learner.glob("*.json") if p.stem.isdigit()), key=lambda p: int(p.stem)):
        kept = read(path)
        if kept["over"]:
            yield int(path.stem), path, kept
