"""Lets learners play whole runs of a roguelike: N of each way, M runs each, with the page the way lets them keep. Who keeps a page plays them one after the other, the rest side by side.

    python scripts/school/road/play.py RUN --ways none,review --learners 2 --runs 2
    python scripts/school/road/play.py RUN --runs 10            (goes on with a run that is there: longer, or with more learners)
    python scripts/school/road/play.py RUN --ways none,other --page other=scripts/school/road/pages/other.md     (a page somebody else has written)

``none`` begins every run as a newcomer. ``review`` keeps a page of beliefs, and goes back over each run before it writes there. Any other
way is the name of a page (``--page``) that its learners are given before every run; ``pages/other.md`` is one that is of no use to them. With an empty page
(``--page again=/dev/null``) they are a second group of newcomers: how far it lies from ``none`` is what chance alone does. Every run
is one headless ``claude`` with nothing of its owner's (``../play.py``): what it knows of the game stands in the order it is given and on
the game's page. The same command again goes on where it stood, also in the middle of a run. Then: ``node scripts/school/road/measure.ts RUN``.
"""
from __future__ import annotations

import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Iterable

import road
import run as school
import play as table

table.__file__ = __file__  # ``seated`` looks for the seat beside its own file
table.WHO = "You play a card game by yourself, and to win."
SITTINGS = 8  # so often it is sent back to a run it got up from

ORDER = """{sits} You are one woman against whoever stands on the road, with a deck of cards that grows as you go. A run is three acts, and most runs are lost.

# The rules

{rules}
{page}
# How you play

`show` tells where you stand, with everything the page tells. `act` does what you say, and comes back with what happened and the page as it is then. Say acts in the words of the list of actions,
a whole turn at once where you can: play Plate #7; play Cut #3 -> Lousy Watchman 1; end turn. It stops by itself where something new came up. `try_it` says what one act would do now, and `wiki` what the
game's own wiki has on a card, a foe or a word. {begun}Play to win, and play the run to its end, until the page says that it is won or lost: nobody is there to answer a question."""

LATE = """You have just played a run of {name}. {page}
`run_again` tells the whole run from its first stop. Read it, then bring your list of beliefs up to date with `go_over`: it is all you will have of it when you begin your next run."""


def the_page(way: str, folder: Path, k: int) -> str:
    if way == "none":
        return ""
    if way != "review":
        if not (folder / "0.page.md").read_text().strip():
            return ""
        return f"\n# A page\n\nSomebody who plays card games wrote this for whoever sits down to play.\n\n{(folder / '0.page.md').read_text().strip()}\n"
    if k == 1:
        return "\n# Your page\n\nYou will play many runs of this game. After each you go back over it and keep one page, and that page is all you will have when you begin the next. It is still empty.\n"
    return f"\n# Your page\n\nYou wrote this after your last run. It is all you have of the {k - 1} you have played.\n\n{(folder / f'{k - 1}.page.md').read_text().strip()}\n"


def the_order(run: road.Run, way: str, folder: Path, k: int) -> str:
    name = run.game.title()
    if road.kept(folder, k)["over"]:
        page = the_page(way, folder, k).strip()
        return LATE.format(name=name, page=f"\n\n{page}\n" if k > 1 else "")
    sits = f"You begin a run of a card game called {name}. " + ("You have never played it." if k == 1 or way != "review" else f"It is your run number {k}.")
    return ORDER.format(sits=sits, rules=road.the_rules(run.game), page=the_page(way, folder, k), begun="You were called away in the middle of the run: it has waited for you. " if road.kept(folder, k)["keys"] else "")


def learn(run: road.Run, way: str, n: int, runs: Iterable[int], folder: Path) -> None:
    """These runs of learner ``n`` in order, those left out that are finished."""
    for k in runs:
        if not (folder / f"{k}.json").exists():
            road.begin(folder, run, n, k)
        sat = school.read(folder / f"{k}.sat.json") or []
        over = lambda: road.kept(folder, k)["over"]
        broke = 0
        while not over() or (way == "review" and not (folder / f"{k}.page.md").exists()):
            if sum(not s["broke"] for s in sat) >= SITTINGS:
                table.say(f"{folder.name}: run {k} is not finished after {SITTINGS} sittings; it stops here")
                return
            if (chair := road.sat_down(folder, k)) is None:  # one left over from a command that was broken off: it plays on, and this one after it
                time.sleep(20)
                continue
            chair.close()
            late, sitting = ["late"] if over() else [], len(list(folder.glob(f"{k}.said*.jsonl"))) + 1
            sat.append(table.seated(the_order(run, way, folder, k), [str(folder), str(k), way, *late], run.model, run.effort, folder / f"{k}.said{sitting}.jsonl"))
            school.write(folder / f"{k}.sat.json", json.dumps(sat))
            broke = broke + 1 if sat[-1]["broke"] else 0
            if broke:  # the way to the models, most likely: it has tried for long itself
                table.say(f"{folder.name}: run {k}, sitting {len(sat)} broke: {sat[-1]['last']}")
                time.sleep(min(600, 30 * broke))
        if sat and "told" not in sat[-1]:
            how = over()
            table.say(f"{folder.name}: run {k} {'won' if how['won'] else f'''lost at {how['act']}/{how['day']}'''} in {sum(s['minutes'] for s in sat):.0f} min, {len(sat)} sitting{'s' * (len(sat) > 1)}, {sat[-1]['calls']}, wrote {sum(s['wrote'] or 0 for s in sat)}")
            sat[-1]["told"] = True
            school.write(folder / f"{k}.sat.json", json.dumps(sat))


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run", help="its name: a folder under HANDS/school/road")
    p.add_argument("--game", default="moult")
    p.add_argument("--level", default="regular", choices=("regular", "hard"))
    p.add_argument("--model", default="claude-sonnet-5-6")
    p.add_argument("--effort", default="low")
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--ways", default="none,review")
    p.add_argument("--page", action="append", default=[], metavar="WAY=FILE", help="the page the learners of a way are given")
    p.add_argument("--learners", type=int, default=2)
    p.add_argument("--first", type=int, default=1, help="the number of the first of them: two commands at once must not have the same learner")
    p.add_argument("--runs", type=int, default=2)
    p.add_argument("--from", dest="since", type=int, default=1, help="the first of the runs to play, for those who keep nothing: theirs need not wait for each other")
    p.add_argument("--side", type=int, default=4, help="learners playing at once; each takes about 450 MB")
    a = p.parse_args()
    run = road.open_run(a.run)[1] if (road.HOME / a.run / "run.json").exists() else road.Run(a.game, a.level, a.model, a.effort, a.seed)
    folder, jobs, pages = road.make_run(a.run, run), [], dict(x.split("=", 1) for x in a.page)
    for n in range(a.first, a.first + a.learners):
        for way in a.ways.split(","):
            own = folder / f"{way}-{n}"
            own.mkdir(exist_ok=True)
            if way not in ("none", "review") and not (own / "0.page.md").exists():
                if way not in pages:
                    p.error(f"{way} is no way of learning, and no page: --page {way}=FILE")
                school.write(own / "0.page.md", Path(pages[way]).read_text())
            runs = range(1, a.runs + 1)
            jobs += [(way, n, runs, own)] if way == "review" else [(way, n, [k], own) for k in runs if k >= a.since]
    with ThreadPoolExecutor(a.side) as pool:
        for done in [pool.submit(learn, run, way, n, runs, own) for way, n, runs, own in jobs]:
            done.result()


if __name__ == "__main__":
    main()
