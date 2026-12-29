"""wander.py GAME [--seconds 60] [--seed 1] [--jobs 4]: is there a position that cannot be drawn, or a move that breaks the match?

    python scripts/table/lead/wander.py draft --seconds 60

Two who choose at random play match after match, each with other decks (in the draft with cards drawn from the whole cube, so that every card comes), through the same ``Match`` as at the
table: after each move both boards, the beats and the moves are made, and now and then a preview. Whatever throws is told once, with how often, the seed and the moves that led to it.
On 29 December 2026 no board could be drawn once Keiga had died and taken a creature: a value that is mostly the id of a card was the words "for good", and the match was over for its player.
Exit 1 when something threw. A slow game gets through fewer matches: give it longer.
"""
import argparse
import faulthandler
import json
import logging
import os
import random
import re
import subprocess
import sys
import time
import traceback
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
os.environ["HYPERDRAFT_STRICT"] = "1"
from src.table.game import Setup, table_game  # noqa: E402
from src.table.match import Match  # noqa: E402

LAST = re.compile(r"^(pass|end|done|go:end|stop|hold|toss|concede)|\"pass\"|^end")


def choose(moves, dice):
    """Any move that can be made; what only ends or undoes comes seldom, or nothing would ever lie on the table."""
    open_ = [m for m in moves if not m.disabled_reason]
    does = [m for m in open_ if not LAST.search(f"{m.kind} {m.id}") and not LAST.search(m.id)]
    return dice.choice(does if does and dice.random() < 0.86 else open_)


class Wanderer:
    clock = None

    def __init__(self, dice):
        self.dice = dice

    def decide(self, game, d, port):
        return choose(port.legal(game, d), self.dice)


def setup_of(game: str, seed: int, dice: random.Random) -> Setup:
    rules, options = table_game(game), {}
    names = [d.id for d in rules.decks()]
    decks = (dice.choice(names), dice.choice(names))
    if rules.seat_for(decks[0]) is not None:  # two sides that differ (SCP)
        mine, theirs = [[n for n in names if rules.seat_for(n) == s] for s in (0, 1)]
        decks = (dice.choice(mine), dice.choice(theirs))
    if game == "draft" and dice.random() < 0.8:
        import src.cards.cube.decks  # noqa: F401: only then the core knows the cards
        from src.engine import draft_core as core
        lands = {"W": "Plains", "U": "Island", "B": "Swamp", "R": "Mountain", "G": "Forest"}
        every = [c for c in (core.CARDS.values() if isinstance(core.CARDS, dict) else core.CARDS) if c.name not in lands.values() and c.rarity]
        if every:
            lists = []
            for _ in range(2):
                pair = dice.sample("WUBRG", 2)
                fits = [c.name for c in every if set(c.colors) <= set(pair)]
                cards = dice.sample(fits, min(24, len(fits)))
                lists.append(cards + [lands[pair[i % 2]] for i in range(40 - len(cards))])
            options["lists"] = lists
    return Setup(game, decks, 0, "regular", seed, options)


def wander(job) -> tuple[Counter, dict, int, int]:
    game, seed, until = job
    logging.disable(logging.CRITICAL)
    faults, first, matches, moves = Counter(), {}, 0, 0
    while time.monotonic() < until:
        seed += 1000
        dice, match = random.Random(seed), None
        try:
            match = Match(f"{seed:016x}", setup_of(game, seed, dice))
            matches += 1
            match.bots = {seat: Wanderer(dice) for seat in match.bots}
            for _ in range(260):
                if match.ended is not None or time.monotonic() > until + 15:
                    break
                moves += 1
                if match.bot_to_move:
                    match.foe_step()
                else:
                    legal = match.legal()
                    if dice.random() < 0.12 and (some := [m for m in legal if not m.disabled_reason]):
                        match.preview(dice.choice(some).id)
                    match.act(choose(legal, dice).id)
                for seat in match.seats:
                    match.board(seat=seat)
        except Exception as e:  # noqa: BLE001: that is what it looks for
            at = [f for f in traceback.extract_tb(e.__traceback__) if "/src/" in f.filename]
            where = f"{Path(at[-1].filename).name}:{at[-1].lineno} {at[-1].name}" if at else "?"
            what = f"{type(e).__name__}: {str(e)[:110]} at {where}"
            what = re.sub(r"\b[ct][0-9a-f]{1,8}\b", "ID", what)
            faults[what] += 1
            first.setdefault(what, (seed, 0 if match is None else len(match.log), "" if match is None or not match.log else str(match.log[-1])[:90], " < ".join(f"{Path(f.filename).name}:{f.lineno}" for f in at[-5:][::-1])))
    return faults, first, matches, moves


def main() -> int:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("game")
    ask.add_argument("--seconds", type=float, default=60)
    ask.add_argument("--seed", type=int, default=1)
    ask.add_argument("--jobs", type=int, default=4)
    ask.add_argument("--alone", action="store_true", help=argparse.SUPPRESS)
    how = ask.parse_args()
    if how.alone:
        faulthandler.dump_traceback_later(how.seconds + 40, exit=True)  # a move that never comes back is a finding, too
        print(json.dumps(wander((how.game, how.seed, time.monotonic() + how.seconds))))
        return 0
    one = [sys.executable, __file__, how.game, "--seconds", str(how.seconds), "--alone", "--seed"]
    running = [subprocess.Popen([*one, str(how.seed + i)], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) for i in range(how.jobs)]
    told = []
    for i, p in enumerate(running):
        out, err = p.communicate()
        try:
            told.append(json.loads(out.splitlines()[-1]))
        except (IndexError, ValueError):
            told.append([{f"seed {how.seed + i}: it never came back, or fell: " + " < ".join(re.findall(r'File ".*?/(\w+\.py)", line (\d+)', err)[0] if re.findall(r'File ".*?/(\w+\.py)", line (\d+)', err) else ["?"]): 1}, {}, 0, 0])
    faults, first = Counter(), {}
    for some, where, _, _ in told:
        faults += some
        for k, v in where.items():
            first.setdefault(k, v)
    print(f"{how.game}: {sum(t[2] for t in told)} matches, {sum(t[3] for t in told)} moves, {sum(faults.values())} threw in {len(faults)} ways")
    for what, n in faults.most_common(12):
        seed, at, last, way = first.get(what, (how.seed, 0, "", ""))
        print(f"  {n:4} x {what}\n         seed {seed}, after move {at} {last}\n         {way}")
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main())
