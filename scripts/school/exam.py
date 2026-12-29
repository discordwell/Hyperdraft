"""What a page is worth: the same positions for everybody, one turn each, played with that page and with none.

    python scripts/school/exam.py RUN --make 64                                   (deals the positions: turns with much at stake, one a match, out of matches of our own bots)
    python scripts/school/exam.py RUN --pages none,notes@1,notes@10,review@10     (every learner of that way, its page as it stood after that match)
    python scripts/school/exam.py RUN --pages review-2@20 --model claude-haiku-5-5 --called haiku
    python scripts/school/exam.py RUN --bots hard,regular                         (our own at the same turns)
    python scripts/school/exam.py RUN --table

Whole matches differ by their deals more than by who plays them. Here everybody meets the same turns, and what is compared is what each page cost on
the same turn. The player is a fresh one each time: it takes over a match in the middle and plays the turn that is on.
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
from typing import Any, Optional

import measure
import play
import run as school

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.thinking import weigh

STAKE, OPEN = 8.0, (15.0, 90.0)  # wins of 100 between the best and the worst of our own lines, and how open the match has to be still
LATEST = 10  # of its own turns

ORDER = """You take over a match of a card game called {name} in the middle, and play the turn that is on; after it somebody else goes on. You play {deck}; across from you sits a strong
player with {foe}.

# The rules

{rules}

# Your deck

{cards}
{page}
# At the table

`look` shows where the match stands, with every card's text and your moves. `try_moves` shows what a line of moves would do, without making it. `play` makes your moves. Play this one turn as well as
you can, and end it: nobody is there to answer a question."""


def position(job: tuple[dict[str, Any], int]) -> Optional[dict[str, Any]]:
    """One turn out of a match of Regular against the run's bot; None where nothing in it was much of a choice."""
    fields, n = job
    setup = school.Run(**{**fields, "seed": 900 + fields["seed"]}).setup(1 + n // 500, 1 + n % 500)
    rules = table_game(setup.game)
    match = school.no_clock(Match("position", setup))
    bot = rules.bot(match.guest, setup.decks[setup.guest], "regular", seed_for(setup.seed, "position", 0))
    bot.clock = None
    wanted, turn = 1 + seed_for(setup.seed, "which turn", 0) % LATEST, None
    while match.ended is None:
        if match.bot_to_move:
            match.foe_step()
            continue
        board = rules.board(match.game, match.guest)
        if not school.starting(board) and school.turn_of(board) == (wanted, "you"):
            lines = rules.lines(match.game, match.guest, setup.decks[setup.guest], measure.SECONDS, 1)
            worth = [100 * w.mean for w in weigh(rules, match.game, match.guest, lines, 1, tries=20 * len(lines))] if len(lines) >= 4 else [0.0]
            if max(worth) - min(worth) < STAKE or not OPEN[0] <= max(worth) <= OPEN[1]:
                return None
            return {"setup": school.asdict(setup), "log": match.log, "over": None, "faults": [], "turn": wanted, "since": len(match.log), "stake": round(max(worth) - min(worth), 1)}
        match.act(bot.decide(match.game, rules.port.decision(match.game), rules.port).id, match.guest)
    return None


def make(folder: Path, run: school.Run, many: int, cores: int) -> None:
    fields = {k: v for k, v in school.asdict(run).items() if k != "models"}
    found: list[dict[str, Any]] = []
    with ProcessPoolExecutor(cores) as pool:
        for begun in range(0, 40 * many, 8 * cores):  # in order, so that the same command deals the same positions
            found += [p for p in pool.map(position, [(fields, n) for n in range(begun, begun + 8 * cores)]) if p]
            if len(found) >= many:
                break
    found = found[:many]
    for n, p in enumerate(found, 1):
        school.write(folder / "exam" / "positions" / f"{n}.json", json.dumps(p))
    turns = sorted(p["turn"] for p in found)
    print(f"{len(found)} positions, turns {turns[0]} to {turns[-1]}, half of them by turn {turns[len(turns) // 2]}")


def pages(folder: Path, asked: str) -> dict[str, str]:
    """The pages asked for by the name they are told under: "notes@10" is every notes learner's after match 10."""
    out = {}
    for one in filter(None, asked.split(",")):
        who, _, k = one.partition("@")
        if who == "none":
            out["none"] = ""
            continue
        if who.endswith(".md"):
            out[Path(who).stem] = Path(who).read_text()
            continue
        for own in school.learners(folder):
            if who in (own.name, own.name.rpartition("-")[0]) and (own / f"{k}.page.md").exists():
                out[f"{own.name}@{k}"] = (own / f"{k}.page.md").read_text()
    return out


def sit(run: school.Run, folder: Path, label: str, page: str, n: int, model: str, effort: str) -> None:
    """One fresh player at one position, until it has played the turn."""
    own, at = folder / "exam" / label, folder / "exam" / "positions" / f"{n}.json"
    path, begun = own / f"{n}.json", school.read(at)
    kept = school.read(path)
    if kept and len(kept["log"]) > begun["since"]:
        return
    setup = school.setup_of(begun)
    deck, foe = (play.named(run.game, setup.decks[i]) for i in (setup.guest, 1 - setup.guest))
    has = f"\n# A page about this game\n\nIt was written by somebody who has played it, for the next time.\n\n{page.strip()}\n" if page else ""
    order = ORDER.format(name=table_game(run.game).name, deck=deck, foe=foe, rules=play.the_rules(run.game), cards=play.the_cards(run.game, setup.decks[setup.guest]), page=has)
    for sitting in range(1, 6):
        school.write(path, at.read_text())
        spent = play.seated(order, [str(own), str(n), "none", "turn"], model, effort, own / f"{n}.said.jsonl")
        if len(school.read(path)["log"]) > begun["since"]:
            return
        play.say(f"{label} {n}: sitting {sitting} played nothing: {spent['last']}")


def by_bot(job: tuple[str, str, str]) -> None:
    """The same turn played by one of our own."""
    at, own, level = Path(job[0]), Path(job[1]), job[2]
    begun = school.read(at)
    setup = school.setup_of(begun)
    match = school.no_clock(Match.replay("bot", setup, begun["log"]))
    bot = match.rules.bot(match.guest, setup.decks[setup.guest], level, seed_for(setup.seed, "exam", 0))
    bot.clock = None
    while match.mover == match.guest:
        match.act(bot.decide(match.game, match.rules.port.decision(match.game), match.rules.port).id, match.guest)
    school.keep(own / at.name, match)


def cost(path: Path) -> str:
    """Measures one played turn."""
    kept, begun = school.read(path), school.read(path.parents[1] / "positions" / path.name)
    rows = measure.measured(school.setup_of(begun), kept["log"], begun["since"])
    school.write(path.with_name(f"{path.stem}.cost.json"), json.dumps({"cost": round(sum(r["cost"] for r in rows), 2), "rows": rows}))
    return path.name


def table(folder: Path) -> dict[str, dict[int, float]]:
    """label -> position -> what its turn cost."""
    out: dict[str, dict[int, float]] = defaultdict(dict)
    for path in sorted((folder / "exam").glob("*/*.cost.json")):
        out[path.parent.name][int(path.name.split(".")[0])] = school.read(path)["cost"]
    return out


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--make", type=int, default=0)
    p.add_argument("--pages", default="")
    p.add_argument("--model")
    p.add_argument("--effort")
    p.add_argument("--called", default="", help="put before each page's name, for another model")
    p.add_argument("--side", type=int, default=16)
    p.add_argument("--cores", type=int, default=6)
    p.add_argument("--bots", default="", help="hard,regular: our own play the same turns")
    p.add_argument("--table", action="store_true")
    a = p.parse_args()
    folder, run = school.open_run(a.run)
    if a.make:
        make(folder, run, a.make, a.cores)
    if a.pages:
        numbers = sorted(int(p.stem) for p in (folder / "exam" / "positions").glob("*.json"))
        jobs = [(f"{a.called}{':' if a.called else ''}{label}", page, n) for n in numbers for label, page in pages(folder, a.pages).items()]
        with ThreadPoolExecutor(a.side) as pool:
            for done in [pool.submit(sit, run, folder, label, page, n, a.model or run.model, a.effort or run.effort) for label, page, n in jobs]:
                done.result()
    if a.bots:
        with ProcessPoolExecutor(a.cores) as pool:
            list(pool.map(by_bot, [(str(x), str(folder / "exam" / f"bot {level}"), level) for level in a.bots.split(",") for x in (folder / "exam" / "positions").glob("*.json")]))
    todo = [x for x in (folder / "exam").glob("*/*.json") if x.stem.isdigit() and x.parent.name != "positions" and not x.with_name(f"{x.stem}.cost.json").exists()]
    with ProcessPoolExecutor(a.cores) as pool:
        list(pool.map(cost, todo))
    if a.table or a.pages or a.bots:
        got = table(folder)
        base = got.get("none", {})
        for label, costs in sorted(got.items()):
            m, off = measure.spread(list(costs.values()))
            both = [costs[n] - base[n] for n in costs if n in base]
            d, d_off = measure.spread(both) if label != "none" and len(both) > 1 else (0.0, 0.0)
            print(f"{label:24} {m:6.2f} +-{off:.2f} a turn over {len(costs)}" + (f"; against no page on the same turns {d:+.2f} +-{d_off:.2f}" if label != "none" else ""))


if __name__ == "__main__":
    main()
