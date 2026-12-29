"""Yu-Gi-Oh!: whole matches with the lists served or with others, and what lay dead in each hand.

    python scripts/table/duel_lists.py hard goat --seconds 500 --seed 31 --out rows.jsonl       one deck against the four others, both seats
    python scripts/table/duel_lists.py hard goat --change "+1 Metamorphosis, -1 Exiled Force"   the same with cards changed
    python scripts/table/duel_lists.py --read goat rows.jsonl more.jsonl                        what the rows say

A card lies dead in a turn of its owner's in which nothing could be done with it: no summon, no play, and for a spell that is not quick
laying it down is no play. ``held back``: Burn's cards held every monster there; ``bare``: a turn begun with no monster in hand or field.
The rules run compiled (``scripts/table/lead/cores.py``, laid once into HANDS/lists-...), Hard with all its tries and no clock.
A match hangs on its seed and its lists: the same line plays the same matches again.
"""
from __future__ import annotations

import argparse
import hashlib
import itertools
import json
import math
import multiprocessing as mp
import os
import random
import shutil
import subprocess
import sys
import threading
import time
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Iterator

TREE = Path(__file__).resolve().parents[2]
sys.path.insert(0, os.environ.get("LISTS_AT") or str(TREE))


def compiled() -> str:
    """A copy of this tree's sources with the compiled rules laid over them."""
    used = sorted(p for part in ("src/engine", "src/cards/yugioh", "src/ai/yugioh") for p in (TREE / part).glob("*") if p.is_file())
    at = Path(os.environ.get("HANDS") or Path.home() / "hands") / f"lists-{hashlib.sha256(b''.join(p.read_bytes() for p in used)).hexdigest()[:12]}"
    if not (at / "ready").exists():
        making = at.with_name(f"{at.name}-{os.getpid()}")
        shutil.copytree(TREE / "src", making / "src")
        subprocess.run([sys.executable, str(TREE / "scripts/table/lead/cores.py"), str(making)], check=True, stdout=subprocess.DEVNULL)
        (making / "ready").touch()
        making.rename(at) if not at.exists() else shutil.rmtree(making)
    return str(at)


class Eye:
    """What one side had to do with its hand, turn by turn."""

    def __init__(self, seat: int):
        self.seat, self.turn, self.own, self.bare, self.first = seat, 0, 0, 0, None
        self.cards: dict[str, list] = {}  # card: its name, own turns it was held, own turns it lay dead
        self.turns = ""  # of each own turn but the match's first: A it could attack, L Burn's cards held all back, . neither

    def main(self, d: Any, moves: list) -> None:
        me = self.seat
        if d.turn != self.turn:
            self.over(d)
            self.turn, self.own, self.can, self.hand, self.hit = d.turn, self.own + 1, set(), set(), False
            self.bare += not d.mons(me) and not any(d.card(c).kind == "monster" for c in d.hand[me])
            if self.first is None:
                self.first = any(v in ("summon", "set", "call") and d.card(c).kind == "monster" for v, c, _ in moves if c)
        for verb, cid, _ in moves:
            self.hit |= verb == "attack"
            if cid in d.hand[me] and (verb != "set" or d.card(cid).kind != "spell" or d.card(cid).sub == "quick"):
                self.can.add(d.name[cid])
        self.now = set(d.hand[me])
        self.hand |= self.now
        locks = [(d.card(c), where) for c, where in d.standing if where != me and d.card(c).lock is not None]
        mine = [m for m in d.mons(me) if m.card.sub != "token" and m.card.atk > 0]
        self.held = bool(mine and locks) and all(any(card.lock(d, where, me, m) for card, where in locks) for m in mine)

    def over(self, d: Any) -> None:
        if not self.turn:
            return
        for cid in self.hand:
            row = self.cards.setdefault(cid, [d.name[cid], 0, 0])
            row[1] += 1
            row[2] += cid in self.now and d.name[cid] not in self.can
        if self.turn > 1:
            self.turns += "A" if self.hit else "L" if self.held else "."

    def told(self, d: Any) -> dict[str, Any]:
        self.over(d)
        return {"own": self.own, "first": self.first, "bare": self.bare, "turns": self.turns, "cards": sorted(self.cards.values())}


def listed(deck: str, change: dict[str, int]) -> tuple:
    """The list with its changes, and the extra deck."""
    from src.cards.yugioh.core_decks import CARDS, DECKS
    cards = Counter(DECKS[deck].main)
    for name, n in change.items():
        cards[name] += n
    if min(cards.values()) < 0 or sum(cards.values()) != 40 or max(cards.values()) > 3 or not set(cards) <= set(CARDS):
        raise SystemExit(f"that is no list of 40: {change}")
    return tuple(c for c, n in cards.items() for _ in range(n)), DECKS[deck].extra


def play(job: tuple) -> dict[str, Any]:
    from src.table.ids import Counter as Ids, counted
    with counted(Ids()):  # the same ids again: the same match again
        return match(*job)


def match(seed: int, level: str, mine: str, a: str, b: str, change: dict[str, int]) -> dict[str, Any]:
    from src.ai.yugioh import bot
    from src.engine import yugioh_core as Y
    lists = tuple(listed(deck, change if deck == mine else {}) for deck in (a, b))
    d, eyes, dice, mind, k = Y.new_duel(lists, seed), [Eye(0), Eye(1)], [random.Random(seed * 2 + 1 + s) for s in (0, 1)], getattr(bot, level.upper()), 0
    d.log = None
    while d.over is None and d.turn < 150 and k < 4000:
        seat, moves = d.ask.seat, Y.moves(d)
        if d.ask.kind == "main":
            eyes[seat].main(d, moves)
        Y.take(d, moves[0] if len(moves) == 1 else bot.think(d, seat, dice[seat], mind))
        k += 1
    return {"seed": seed, "level": level, "a": a, "b": b, "change": change, "w": d.over[0] if d.over else None, "turn": d.turn, "eyes": [e.told(d) for e in eyes]}


def share(won: float, n: int) -> str:
    p = won / n
    return f"{100 * p:.0f} ±{196 * math.sqrt(p * (1 - p) / n):.0f} ({n})"


def page(deck: str, rows: list[dict[str, Any]]) -> Iterator[str]:
    for level in ("regular", "hard"):
        per: dict[str, list] = defaultdict(list)
        for r in rows:
            if r["level"] == level and deck in (r["a"], r["b"]) and r["w"] is not None:
                seat = int(r["b"] == deck)
                per[r["a"] if seat else r["b"]].append((r["w"] == seat, r["eyes"][seat]))
        if not per:
            continue
        eyes = [e for found in per.values() for _, e in found]
        cards = [c for e in eyes for c in e["cards"]]
        held, dead, of = sum(c[1] for c in cards), sum(c[2] for c in cards), Counter()
        for name, _, n in cards:
            of[name] += n
        yield f"{level}: {deck} wins of 100: " + ", ".join(f"{foe} {share(sum(w for w, _ in found), len(found))}" for foe, found in sorted(per.items()))
        yield f"  of 100 card-turns in the hand dead: {100 * dead / held:.1f}; most: " + ", ".join(f"{name} {100 * n / held:.1f}" for name, n in of.most_common(6))
        yield f"  first hand without a monster to put down {share(sum(not e['first'] for e in eyes), len(eyes))}; own turns begun bare {100 * sum(e['bare'] for e in eyes) / sum(e['own'] for e in eyes):.1f} of 100"
        long = [e["turns"] for _, e in per.get("burn", ()) if len(e["turns"]) >= 4]
        if long:
            yield f"  against Burn, of 4 own turns and more: never one attack {share(sum('A' not in t for t in long), len(long))}; held back 5 turns on end {share(sum('LLLLL' in t for t in long), len(long))}"


def main() -> None:
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument("level", nargs="?", choices=("regular", "hard"))
    q.add_argument("deck", nargs="?")
    q.add_argument("--read", nargs="+", metavar=("DECK", "ROWS"), help="play nothing, say what the rows of this deck hold")
    q.add_argument("--change", default="", help='"+1 Card, -1 Another"')
    for name, kind, value in (("seconds", float, 60), ("seed", int, 1), ("procs", int, 4), ("out", str, "duel_lists.jsonl")):
        q.add_argument(f"--{name}", type=kind, default=value)
    o = q.parse_args()
    if o.read:
        return print("\n".join(page(o.read[0], [json.loads(line) for name in o.read[1:] for line in open(name)])))
    if not o.deck:
        q.error("a level and a deck")
    if "LISTS_AT" not in os.environ:
        os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, "LISTS_AT": compiled()})
    from src.cards.yugioh.core_decks import DECKS
    from src.engine import yugioh_core
    change = {name: int(n) for n, name in (part.strip().split(" ", 1) for part in o.change.split(",") if part.strip())}
    listed(o.deck, change)  # said now, and not by every match
    foes, end, room = [d for d in DECKS if d != o.deck], time.time() + o.seconds, threading.Semaphore(o.procs + 1)

    def jobs() -> Iterator[tuple]:
        for n in itertools.count():
            room.acquire()
            if time.time() > end:
                return
            pair = (o.deck, foes[n // 2 % len(foes)])
            yield (o.seed * 10**7 + n, o.level, o.deck, *(pair[::-1] if n % 2 else pair), change)

    os.nice(10)
    rows = []
    with mp.get_context("fork").Pool(o.procs, maxtasksperchild=40) as pool, open(o.out, "a") as out:
        for row in pool.imap_unordered(play, jobs()):
            room.release()
            rows.append(row)
            out.write(json.dumps(row, separators=(",", ":")) + "\n")
            out.flush()
    print(f"{len(rows)} matches, seed {o.seed}, the rules {'compiled' if yugioh_core.__file__.endswith('.so') else 'as plain Python: Hard is the same, and slower'}")
    print("\n".join(page(o.deck, rows)))


if __name__ == "__main__":
    main()
