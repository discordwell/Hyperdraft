"""How hard a game's computers are for somebody new: every deck against all it can meet, no memory, both levels.

    export SCHOOL_RULES=$(scripts/school/rules.sh COMMIT | tail -1)        (one table, one commit; it is written into each run.json)
    python scripts/school/levels.py NAME --game cats --level hard --learners 4 --matches 10 [--seed 5] [--side 24]        (runs NAME-hard-<deck>; the same command goes on)
    python scripts/school/levels.py NAME --say [--before OTHER]        (shares by level, deck, seat; and against another table on the same deals)

The matches are played side by side, for nobody here remembers anything. Take as many matches a learner as a deck has foes, times two, so that both seats come up as often. 120 matches tell a share to within 9 of 100, 240 to within 6, 480 to within 4.
A candidate for a level: the same --seed under another name and other rules, then ``--say --before``. If several candidates were tried on one seed, the one that is chosen plays a fresh seed too, and so does what was there before.
"""
from __future__ import annotations

import argparse
import collections
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import asdict
from pathlib import Path
from typing import Any

import run as school
from measure import spread
from together import one

LEVELS = ("regular", "hard")
short = lambda deck: deck.lower().replace(" ", "-").replace("'", "")


def pairs(game: str) -> dict[str, list[str]]:
    """Each deck and those it can meet: in SCP guards sit against thieves only."""
    from src.table.game import table_game
    rules = table_game(game)
    side = {d.id: rules.seat_for(d.id) for d in rules.decks()}
    return {d: [f for f, t in side.items() if f != d and (s is None or t != s)] for d, s in side.items()}


def table(name: str, level: str) -> dict[tuple[str, int, int], dict[str, Any]]:
    """Every finished match: deck, learner, number."""
    return {(f.name.removeprefix(f"{name}-{level}-"), int(own.name.rpartition("-")[2]), k): kept for f in sorted(school.HOME.glob(f"{name}-{level}-*")) if (f / "run.json").exists()
            for own in school.learners(f) for k, _, kept in school.matches(own)}


def share(xs: list[float]) -> str:
    return f"{sum(xs):.0f} of {len(xs)}" + (" ({:.0f} +-{:.0f})".format(*(100 * v for v in spread(xs))) if len(xs) > 7 else "")


def say(name: str, before: str) -> None:
    won = lambda kept: float(bool(kept["over"]["won"]))
    for level in LEVELS:
        now = table(name, level)
        if not now:
            continue
        print(f"{level}: {share([won(k) for k in now.values()])}")
        for what, of in (("deck", lambda at, kept: at[0]), ("against", lambda at, kept: kept["setup"]["decks"][1 - kept["setup"]["guest"]]), ("seat", lambda at, kept: kept["setup"]["guest"]), ("ends", lambda at, kept: ("won: " if kept["over"]["won"] else "lost: ") + kept["over"]["cause"])):
            by: dict[Any, list[float]] = collections.defaultdict(list)
            for at, kept in now.items():
                by[of(at, kept)].append(won(kept))
            if what == "ends":
                print("   " + ", ".join(f"{e} {len(v)}" for e, v in sorted(by.items(), key=lambda x: -len(x[1]))[:8]))
            else:
                print(f"   by {what}: " + ", ".join(f"{d} {sum(v):.0f}/{len(v)}" for d, v in sorted(by.items(), key=lambda x: -sum(x[1]) / len(x[1]))))
        for other, which, words in ((name, "regular", "Regular minus Hard") if level == "hard" else ("", "", ""), (before, level, f"minus {before}")):
            then = table(other, which) if other else {}
            both = [(won(now[at]), won(then[at])) for at in now if at in then and then[at]["setup"]["seed"] == now[at]["setup"]["seed"]]
            if len(both) > 7:
                m, off = spread([(b - a if other == name else a - b) for a, b in both])
                print(f"   same deals, {words}: {100 * m:+.0f} +-{100 * off:.0f} over {len(both)}")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("name")
    p.add_argument("--game", default="")
    p.add_argument("--level", default="regular", choices=LEVELS)
    p.add_argument("--learners", type=int, default=2)
    p.add_argument("--matches", type=int, default=10)
    p.add_argument("--seed", type=int, default=5)
    p.add_argument("--side", type=int, default=24, help="matches at once; a player takes about 300 MB")
    p.add_argument("--say", action="store_true")
    p.add_argument("--before", default="")
    a = p.parse_args()
    if a.say:
        return say(a.name, a.before)
    jobs = []
    for deck, foes in pairs(a.game).items():
        run, folder = school.Run(a.game, deck, foes, a.level, seed=a.seed), school.HOME / f"{a.name}-{a.level}-{short(deck)}"
        if not (folder / "run.json").exists():
            school.write(folder / "run.json", json.dumps({**asdict(run)}, indent=1))
            school.write(folder / "rules", str(Path(school.RULES).name))
        for n in range(1, a.learners + 1):
            for k in range(1, a.matches + 1):
                kept = school.read(folder / f"none-{n}" / f"{k}.json")
                if not (kept and kept["over"]):
                    jobs.append((run, folder / f"none-{n}", n, k))
    jobs.sort(key=lambda j: (j[3], j[2]))
    print(f"{len(jobs)} matches to play under {school.RULES}", flush=True)
    with ThreadPoolExecutor(a.side) as pool:
        for done in as_completed([pool.submit(one, *j) for j in jobs]):
            done.result()
    say(a.name, a.before)


if __name__ == "__main__":
    main()
