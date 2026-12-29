"""What a run of the school is on the road: learners who play whole runs of a roguelike, one after the other.

It lies on the disk as the matches of ``scripts/school`` do (``../run.py``): a folder with ``run.json`` and in it one folder a learner,
``<way>-<n>``. A learner's folder holds, for its run k, ``k.json`` (``Kept``: the seed, every move by its key, how it ended), ``k.session``
(the same run as the game's own interface keeps it), ``k.said1.jsonl`` (what the model read, thought and did), and ``k.page.md`` with
``k.beliefs.json`` (its page as it stood after run k). ``measure.ts`` puts ``k.cost.json`` beside them.

The game is played by its own interface, ``yard/packages/players/bin/session.ts`` of a checkout of the branch yard-trunk; ``YARD`` says
where its folder yard/ is (``~/yard/yard`` without it).
"""
from __future__ import annotations

import fcntl
import json
import os
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import IO, Any, Optional

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import run as school  # noqa: E402

YARD = Path(os.environ.get("YARD") or Path.home() / "yard/yard")
HOME = school.HOME / "road"


@dataclass
class Run:
    """Learner n of any way has the same runs as learner n of any other: the same maps, foes, offers and deals."""

    game: str = "moult"
    level: str = "regular"
    model: str = "claude-sonnet-5-6"
    effort: str = "low"
    seed: int = 1

    def seed_of(self, learner: int, k: int) -> int:
        """The seed of learner ``learner``'s run ``k``, both counted from 1."""
        return 100_000 * self.seed + 1000 * learner + k


def open_run(name: str) -> tuple[Path, Run]:
    folder = HOME / name
    return folder, Run(**json.loads((folder / "run.json").read_text()))


def make_run(name: str, run: Run) -> Path:
    folder = HOME / name
    if (folder / "run.json").exists():
        there = open_run(name)[1]
        if there != run:
            raise SystemExit(f"{name} is another run: {asdict(there)}")
    school.write(folder / "run.json", json.dumps(asdict(run), indent=1))
    return folder


# ── one run ──────────────────────────────────────────────────────────────────
def ask(folder: Path, k: int, verb: str, *said: str) -> str:
    """What the game's own interface answers."""
    call = ["node", "packages/players/bin/session.ts", verb, "--dir", str(folder / f"{k}.session"), *said]
    done = subprocess.run(call, cwd=YARD, text=True, capture_output=True, timeout=300)
    return (done.stdout + ("\n" + done.stderr if done.returncode else "")).replace(str(folder / f"{k}.session"), "").strip()


def begin(folder: Path, run: Run, learner: int, k: int) -> None:
    if not (folder / f"{k}.session/session.json").exists():
        hard = ["--hard"] if run.level == "hard" else []
        ask(folder, k, "new", "--seed", str(run.seed_of(learner, k)), "--game", run.game, "--knows", "none", *hard)
    keep(folder, run, learner, k)


def keep(folder: Path, run: Run, learner: int, k: int) -> dict[str, Any]:
    """Brings ``k.json`` up to what has been played, and gives it."""
    log = (folder / f"{k}.session/log.jsonl").read_text().splitlines()
    how = json.loads(ask(folder, k, "summary"))
    over = None if how["result"] == "in progress" else {"won": how["result"] != "lost", "act": how.get("act"), "day": how.get("day")}
    kept = {"who": folder.name, "seed": run.seed_of(learner, k), "level": run.level, "keys": [json.loads(line)["key"] for line in log], "over": over}
    school.write(folder / f"{k}.json", json.dumps(kept))
    return kept


def kept(folder: Path, k: int) -> Optional[dict[str, Any]]:
    return school.read(folder / f"{k}.json")


def sat_down(folder: Path, k: int) -> Optional[IO[str]]:
    """The chair of run ``k``, held as long as the file that comes back is open; None while somebody sits there. Whoever breaks off ``play.py`` leaves the model it started playing."""
    chair = open(folder / f"{k}.chair", "w")
    try:
        fcntl.flock(chair, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        chair.close()
        return None
    return chair


def as_it_went(folder: Path, k: int) -> str:
    """The whole run in words, stop by stop and turn by turn: what was done, and the health it was done with."""
    said: list[str] = []
    stop = turn = None
    for line in (folder / f"{k}.session/log.jsonl").read_text().splitlines():
        one = json.loads(line)
        at = one["at"]
        if (at["act"], at["day"]) != stop:
            stop, turn = (at["act"], at["day"]), None
            said.append(f"\nACT {at['act']}, STOP {at['day']}, health {at['hp']}")
        if at.get("turn") is None:
            said += [f"  {one['action']}", *(f"    {h[:200]}" for h in one["happened"][:3])]
            continue
        if at["turn"] != turn:
            turn = at["turn"]
            said.append(f"  turn {turn}, health {at['hp']}: {one['action']}")
        else:
            said[-1] += f"; {one['action']}"
    return "\n".join(said).strip()


# ── what a newcomer is told ──────────────────────────────────────────────────
#: The parts of the game's own manual that are rules and no lists of what one has yet to meet.
RULES = ("The road", "Jars", "Shell and moult", "Glossary")


def the_rules(game: str) -> str:
    """The rules as the page's own manual tells them, built once."""
    path = HOME / f"rules-{game}.md"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["node", "packages/wiki/bin/manual.ts", "--game", game, "--out", str(path)], cwd=YARD, check=True, capture_output=True)
    parts = [p for p in path.read_text().split("\n## ")[1:] if p.splitlines()[0] in RULES]
    return "\n\n".join("## " + "\n".join(line for line in p.splitlines() if not line.startswith("<a ")).strip() for p in parts)
