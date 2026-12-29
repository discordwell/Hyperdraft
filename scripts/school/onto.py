"""Puts a learner's match, as it stood at one of its turns, on a server's table, so that the real board can be looked at and photographed.

    python scripts/school/onto.py RUN LEARNER MATCH --turn 7 [--after 3]        prints the address on the server of scripts/table/lead/serve.sh

``--after N``: after so many of the learner's moves in that turn. The match on the table is a copy: nothing of the run changes, and nobody goes on with it while it is the learner's move.
"""
from __future__ import annotations

import argparse
import os
import uuid
from pathlib import Path

import run as school

from src.table import store
from src.table.guest import Guest, new_code
from src.table.match import Match


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("learner")
    p.add_argument("match", type=int)
    p.add_argument("--turn", type=int, required=True)
    p.add_argument("--after", type=int, default=0)
    a = p.parse_args()
    kept = school.read(school.open_run(a.run)[0] / a.learner / f"{a.match}.json")
    m, made = school.no_clock(Match(uuid.uuid4().hex[:16], school.setup_of(kept))), 0
    for id in kept["log"]:
        board = m.board(seat=m.guest)
        if m.mover == m.guest and not school.starting(board) and school.turn_of(board) == (a.turn, "you"):
            if made == a.after:
                break
            made += 1
        elif made:
            break
        m._again(id)
    guest = Guest(new_code(), name="The learner")
    store.save(m, Path(os.environ.get("MATCHES") or school.HANDS / "matches"), guest.kept())
    print(f"/play/{m.id}")


if __name__ == "__main__":
    main()
