"""near_end.py GAME [LEFT=1] [--lost] [--decks A,B] [--seed N]: opens a match that is about to end, to film the blow that decides it.

    python scripts/table/lead/near_end.py depths          from the repository's root, with the server's Python

Hard plays the person's side against Regular until somebody has won, and the match is laid down again as it stood at the beginning of the person's
turn LEFT turns before that (1: the turn that wins). Prints the match's id: `/play/<id>` on the server whose matches lie in MATCHES (~/hands/matches), or
`MATCH=<id> FILM=1 node scripts/table/lead/play.mjs GAME`. That film makes the moves that won (they lie in
HANDS/lines). `--lost`: a match the person loses. Another seed is taken until one ends so.
"""
import argparse
import json
import os
import random
import re
import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from src.ai.core.uncollected import uncollected  # noqa: E402
from src.table import store  # noqa: E402
from src.table.game import Setup, table_game  # noqa: E402
from src.table.ids import Counter, counted  # noqa: E402
from src.table.match import Match  # noqa: E402


def choose(match: Match, bot, dice: random.Random):
    """The bot's move as the person may make it; where the person's moves are cut otherwise, the ones that come to the same."""
    rules, open_moves = match.rules, [a for a in match.legal() if not a.disabled_reason]
    if len(open_moves) == 1:
        return open_moves[0]
    d = rules.port.decision(match.game)
    if d.kind == "choice" and getattr(getattr(match.game, "state", None), "pending_choice", d) is None:
        return open_moves[0]  # only a person is asked this (Magic: how the damage of an attacker is divided)
    with counted(Counter(1 << 24)), uncollected():  # its copies must not use up the match's ids
        would = bot.decide(match.game, d, rules.port).id
    same = next((a for a in open_moves if a.id == would), None)
    if same is not None:
        return same
    # Magic and the draft: the bot names all its attackers or blockers at once, the person puts them forward one by one and then says go.
    named = [tuple(re.findall(r"[ct][0-9a-f]+", part)) for part in re.findall(r"\[[^\[\]]*\]|[^\[\],]+", would)]
    whom, pairs = {i for part in named for i in part}, {part for part in named if len(part) == 2}
    for a in open_moves:
        word, _, rest = a.id.partition(":")
        ids = tuple(re.findall(r"[ct][0-9a-f]+", rest))
        if (word == "send" and ids and ids[0] in whom) or (word == "guard" and ids in pairs):
            return a
    go = [a for a in open_moves if a.id.startswith("go:")]
    return next((a for a in go if a.id != "go:end"), None) or next(iter(go), None) or dice.choice(open_moves)


def played(game: str, decks: tuple[str, str], seed: int, until: float):
    """The match to its end, and how many moves had been made as each of the person's turns began."""
    try:
        match = Match(uuid.uuid4().hex[:16], Setup(game, decks, 0, "regular", seed))
    except ValueError:  # SCP: each side has its own seat, and the first match is played from the second
        match = Match(uuid.uuid4().hex[:16], Setup(game, decks[::-1], 1, "regular", seed))
    bot, dice, begun, turn = match.rules.bot(match.you, decks[0], "hard", seed), random.Random(seed), [], None
    while match.ended is None and time.monotonic() < until:
        if match.bot_to_move:
            match.foe_step()
            continue
        board = match.board()
        if board.get("active", "you") in ("you", match.you) and board["turn"] != turn:  # an answer in their turn begins none
            turn = board["turn"]
            begun.append(len(match.log))
        match.act(choose(match, bot, dice).id)
    return match, begun


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("game")
    ask.add_argument("left", nargs="?", type=int, default=1)
    ask.add_argument("--lost", action="store_true")
    ask.add_argument("--decks")
    ask.add_argument("--seed", type=int, default=1)
    ask.add_argument("--seconds", type=float, default=50)
    how = ask.parse_args()
    rules, until = table_game(how.game), time.monotonic() + how.seconds
    decks = tuple(how.decks.split(",")) if how.decks else rules.first_match()
    for seed in range(how.seed, how.seed + 50):
        match, begun = played(how.game, decks, seed, until)
        if match.ended is None:
            sys.exit(f"no such end within {how.seconds:.0f} s; --seconds gives it longer")
        if (match.ended.winner == match.you) == how.lost or len(begun) <= how.left:
            continue
        cut = begun[-how.left]
        folder = Path(os.environ.get("MATCHES") or Path(os.environ.get("HANDS") or Path.home() / "hands") / "matches")
        folder.mkdir(parents=True, exist_ok=True)
        again = Match.replay(uuid.uuid4().hex[:16], match.setup, match.log[:cut])
        store.save(again, folder)
        lines = Path(os.environ.get("HANDS") or Path.home() / "hands") / "lines"
        lines.mkdir(parents=True, exist_ok=True)
        (lines / f"{again.id}.json").write_text(json.dumps(match.log[cut:]))
        print(f"{again.id}   {how.game} {'/'.join(decks)}, seed {seed}: {cut} of {len(match.log)} moves, the person's turn {len(begun) - how.left + 1} of {len(begun)}")
        return


if __name__ == "__main__":
    main()
