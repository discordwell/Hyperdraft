"""Somebody new at the table: a language model that is told the position, the cards' own texts and the moves it has, and nothing else.

    python scripts/table/newcomer.py pokemon --against regular --matches 4 --out ~/new

``ai_series.py`` plays through the door a person's AI uses, where every turn comes with our best lines, weighed: that measures the door.
This one measures the level. No line, no weight, no plan of its deck, no handbook; what the computer did is told as the page shows it. One model at a time, one match each, both seats and all decks in turn, no server. Every message is kept in
``--out`` beside ``series.jsonl``, one line a match. ``--by regular`` lets our own bot sit there instead (a try of the door, no model).
"""
from __future__ import annotations

import argparse
import json
import os
import random
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any, Optional

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.core.seeds import seed_for  # noqa: E402
from src.table import telling  # noqa: E402
from src.table.game import Setup, table_game  # noqa: E402
from src.table.guest import Guest, Seat  # noqa: E402
from src.table.match import Match  # noqa: E402

SYSTEM = """You play one match of a card game against the computer. You know card games in general; this one you have not played before. Play to win.
With every message you get the position, the text of each card you have not seen yet, and the moves you can make now, each with its handle at the start of its line.
Think as long as you like, then end your answer with the moves you make, in this form, one handle a line:
<play>
handle
handle
</play>
One move or several: they are made in that order, until one shows you something new, is no move any more, or your turn is over; then you are told how it stands.
Your turn goes on until you end it with a move that does so. Nothing but the match is of interest here: no remarks about how the game is made."""


class Model:
    """One ``claude`` for the length of a match."""

    def __init__(self, name: str, effort: str, record: Path):
        # Started from inside another Claude Code it must not take itself for a part of it. How it reaches the API stays as this machine has it set.
        inside = ("CLAUDECODE", "CLAUDE_PID", "CLAUDE_EFFORT", "CLAUDE_CODE_SESSION", "CLAUDE_CODE_CHILD", "CLAUDE_CODE_MESSAGING", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SUBAGENT")
        env = {k: v for k, v in os.environ.items() if not k.startswith(inside)}
        self.empty = tempfile.TemporaryDirectory()
        self.record = record.open("a")
        self.tokens = 0
        self.run = subprocess.Popen(
            ["claude", "-p", "--model", name, "--effort", effort, "--system-prompt", SYSTEM, "--setting-sources", "", "--strict-mcp-config",
             "--tools", "", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence"],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, cwd=self.empty.name, env=env)

    def ask(self, words: str) -> str:
        self.record.write(f"\n>>>>>>>>\n{words}\n")
        self.run.stdin.write(json.dumps({"type": "user", "message": {"role": "user", "content": words}}) + "\n")
        self.run.stdin.flush()
        for line in self.run.stdout:
            try:
                said = json.loads(line)
            except ValueError:
                self.record.write(line)
                continue
            if said.get("type") == "result":
                self.tokens += (said.get("usage") or {}).get("output_tokens") or 0
                answer = str(said.get("result"))
                self.record.write(f"\n<<<<<<<<\n{answer}\n")
                self.record.flush()
                if said.get("is_error"):
                    raise RuntimeError(answer[:300])
                return answer
        raise RuntimeError("the model has gone")

    def close(self) -> None:
        self.run.stdin.close()
        self.run.wait(60)
        self.record.close()


def played(chair: Seat, model: Model, first: str) -> int:
    """The match to its end. How many times the model was asked."""
    match, asked, more = chair.match, 0, first
    while True:
        while match.foe_step():
            pass
        if match.ended is not None:
            return asked
        answer = model.ask(f"{more}{chair.report()}")
        asked += 1
        block = re.findall(r"<play>(.*?)</play>", answer, re.S)
        moves = [line.strip().split("  ")[0] for line in block[-1].strip().splitlines()] if block else []
        done, stop = chair.make(moves)
        more = ("You: " + "; ".join(done) + ".\n" if done else "Nothing was played.\n") + (f"Stopped: {stop}.\n" if stop else "") + "\n"
        if asked > 400:
            raise RuntimeError("no end")


def by_bot(chair: Seat, level: str, seed: int) -> int:
    """The same seat with one of our own in it."""
    match, rules, asked = chair.match, chair.match.rules, 0
    bot = rules.bot(chair.seat, chair.deck, level, seed)
    while True:
        while match.foe_step():
            pass
        if match.ended is not None:
            return asked
        chair.report()
        move = bot.decide(match.game, rules.port.decision(match.game), rules.port)
        match.act(move.id, chair.seat)
        asked += 1


def one(args: argparse.Namespace, n: int, pairs: list[tuple[str, str]]) -> dict[str, Any]:
    """The ``n``th match: every pair of different decks once before any comes again, the seats in turn."""
    mine, theirs = pairs[n % len(pairs)]
    seat = (n + n // len(pairs)) % 2
    seed = seed_for(args.seed, "newcomer", n)
    match = Match(f"{n:016x}", Setup(args.game, (mine, theirs) if seat == 0 else (theirs, mine), None, args.against, seed, guest=seat))
    chair = Seat(match, Guest("-", name="New"))
    names = {d.id: d.name for d in match.rules.decks()}
    first = f"The game is {match.rules.name}. You play the deck {names[mine]}, the computer {names[theirs]}.\n\n"
    began, record = time.time(), args.out / f"{args.game}-{args.by}-{args.against}-{args.seed}-{n}.txt"
    model: Optional[Model] = None
    tokens = None
    if args.by in ("regular", "hard"):
        asked = by_bot(chair, args.by, seed)
    else:
        model = Model(args.by, args.effort, record)
        try:
            asked = played(chair, model, first)
        finally:
            tokens = model.tokens
            model.close()
    board = match.board(seat=chair.seat)
    row = {"n": n, "seed": args.seed, "game": args.game, "by": args.by, "against": args.against, "build": args.build, "deck": names[mine], "foe": names[theirs], "won": match.ended.winner == chair.seat,
           "cause": match.ended.cause, "turns": board.get("turn"), "left": [board[s].get("prizes_left", board[s].get("life")) for s in ("you", "foe")],
           "asked": asked, "minutes": round((time.time() - began) / 60, 1), "tokens": tokens, "moves": len(match.moves), "faults": [f["where"] for f in match.faults]}
    with (args.out / "series.jsonl").open("a") as out:
        out.write(json.dumps(row) + "\n")
    (args.out / f"{args.game}-{args.by}-{args.against}-{args.seed}-{n}.steps").write_text("\n".join(f"{s.by or '-'}: {s.label}" for s in match.seen[chair.seat]))
    return row


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("game")
    p.add_argument("--against", default="regular", choices=("regular", "hard"))
    p.add_argument("--by", default="opus", help="a model, or regular or hard for our own bot")
    p.add_argument("--effort", default="high")
    p.add_argument("--matches", type=int, default=2)
    p.add_argument("--first", type=int, default=0, help="the number of the first match")
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--build", default="", help="what is written beside each result, to tell two states of a level apart")
    p.add_argument("--out", type=Path, default=Path(tempfile.gettempdir()) / "newcomer")
    args = p.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    decks = [d.id for d in table_game(args.game).decks()]
    pairs = [(a, b) for a in decks for b in decks if a != b]
    random.Random(args.seed).shuffle(pairs)
    won = 0
    for k in range(args.matches):
        row = one(args, args.first + k, pairs)
        won += row["won"]
        print(f"{row['deck']} v {row['foe']} on {args.against}: {'won' if row['won'] else 'lost'} ({row['cause']}, {row['left']}), turn {row['turns']}, "
              f"asked {row['asked']} times, {row['minutes']} min, {row['tokens']} tokens", flush=True)
    print(f"{args.by} against {args.against}: {won} of {args.matches}")


if __name__ == "__main__":
    main()
