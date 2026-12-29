"""The missing matches of learners who remember nothing, side by side: nobody of them has to wait for another.

    python scripts/school/together.py RUN... --matches 8 [--learners 4] [--side 12]

For runs of ``none`` only, and only when no ``play.py`` is at work on them. A match somebody still sits at (its player goes on when ``play.py`` is ended) is waited for, and finished if that player left it open.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import play
import run as school

from src.table.match import Match


def taken(folder: Path, k: int) -> bool:
    """Whether a player sits at this match now."""
    said = subprocess.run(["pgrep", "-af", f"seat.py .*{folder.parent.name}/{folder.name}"], capture_output=True, text=True).stdout
    return any(str(k) in line.split() for line in said.splitlines())


def one(run: school.Run, folder: Path, n: int, k: int) -> None:
    path, sat = folder / f"{k}.json", []
    while taken(folder, k):
        time.sleep(5)
    if not path.exists():
        folder.mkdir(parents=True, exist_ok=True)
        school.keep(path, school.no_clock(Match(f"{folder.name}-{k}", run.setup(n, k))))
    while not school.read(path)["over"] and len(sat) < play.SITTINGS + 3:
        sat.append(play.sit(run, "none", folder, k, len(sat) + 1))
        if sat[-1]["broke"]:
            time.sleep(30)
    over = school.read(path)["over"]
    play.say(f"{folder.name}: match {k} {'left open' if not over else 'won' if over['won'] else 'lost'} in {sum(s['minutes'] for s in sat):.0f} min, {len(sat)} sittings, side by side")
    school.write(folder / f"{k}.sat.json", json.dumps([*sat[:-1], {**sat[-1], "told": True}] if sat else [{"broke": False, "told": True, "minutes": 0, "wrote": None, "calls": {}}]))


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("runs", nargs="+")
    p.add_argument("--learners", type=int, default=4)
    p.add_argument("--matches", type=int, required=True)
    p.add_argument("--side", type=int, default=12)
    a = p.parse_args()
    jobs = []
    for name in a.runs:
        folder, run = school.open_run(name)
        for n in range(1, a.learners + 1):
            for k in range(1, a.matches + 1):
                kept = school.read(folder / f"none-{n}" / f"{k}.json")
                if not (kept and kept["over"]):
                    jobs.append((run, folder / f"none-{n}", n, k))
    jobs.sort(key=lambda j: (taken(j[1], j[3]), j[3]))  # those somebody sits at come last
    print(f"{len(jobs)} matches are missing", flush=True)
    with ThreadPoolExecutor(a.side) as pool:
        for f in [pool.submit(one, *j) for j in jobs]:
            f.result()


if __name__ == "__main__":
    main()
