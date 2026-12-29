"""What each decision of a learner's cost: the share of wins it gave away against the best line there.

    python scripts/school/measure.py RUN [--cores 6]        (every finished match that has not been measured; the same command again goes on)
    python scripts/school/measure.py --bots hearthstone Hunter Priest,Rogue --who hard,regular,random --matches 40     (the same scale, for our own bots)

A match is stood up again from its moves. A *decision* is what a learner did between two things it could not foresee: a whole turn, or the
part of one up to a card that was turned up, and the rest from there. At each, our search names up to a dozen lines, and they and the
learner's own are played on from there in the same deals of what is hidden (``TableGame.try_line``: a few turns with a quick player, then
the game's judge). The best of them is found in one set of deals; what it and the learner's own line are worth is then counted in *other*
deals, in both the same. Otherwise the best of a dozen noisy numbers looks better than it is, and everybody seems to throw wins away.

``cost`` can so be below nothing: there the learner's line was better than the best we knew. It is told in wins of 100.

``fire``, ``cards`` and ``blows`` say where it was lost (``PARTS``): what the best line is worth more than the best one with the learner's own choice at
the hearth; what that one is worth more than the best with the cards it played as well; and the rest, which is whom it attacked.
"""
from __future__ import annotations

import argparse
import json
import random
import zlib
from concurrent.futures import ProcessPoolExecutor, as_completed
from math import sqrt
from pathlib import Path
from typing import Any, Iterator, Optional, Sequence

import run as school

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action
from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.telling import ENDS
from src.table.thinking import weigh

FIND, COUNT = 12, 100  # deals a line in which the best is looked for (twice as many for the better half, and so on), and in which it and the learner's are counted
FEW, CLOSED = 30, (0.06, 0.985)  # deals where the learner played the best line or the match is as good as over, and what chance of the best line says that it is
WORTH = 2.0  # a decision that seems to cost less than this is not taken apart
SECONDS = 600.0  # never reached: how far the search looks is told in positions
#: The kinds of move by what they decide, a game at a time, in the order they are settled. What stands nowhere belongs to the last part.
PARTS: dict[str, tuple[tuple[str, frozenset[str]], ...]] = {
    "hearthstone": (("start", frozenset({"toss", "done"})), ("fire", frozenset({"burn", "take"})), ("cards", frozenset({"play", "power", "pick"})), ("blows", frozenset({"attack"}))),
    "kindling": (("start", frozenset({"open"})), ("fire", frozenset({"feed"})), ("cards", frozenset({"lay", "grow", "play", "power"})), ("blows", frozenset({"attack", "step", "promote"}))),
}
#: Games whose quick player is too weak to say what a line is worth. In Kindling it said 18 where matches played to the end by Regular said 8 (36 turns, 29 December 2026), however
#: far it looked ahead. There the matches are played to the end: how many lines beside the learner's, how many matches each to find the best, and how many to count.
LONG = {"kindling": (4, 16, 40)}
Line = tuple[Action, ...]


def decisions(match: Match, log: Sequence[str]) -> Iterator[tuple[Any, Line]]:
    """The learner's: the position each began in, and the line it played from there. Plays ``log`` in ``match``."""
    began, line = None, []
    for id in log:
        if match.mover != match.guest:
            match._again(id)
            continue
        if began is None:
            began, line = match.game, []
        move = match._find(id, match.guest)
        match._again(id)
        line.append(move)
        if match.turned_up or match.mover != match.guest:
            yield began, tuple(line)
            began = None


def same(a: Line, b: Line) -> bool:
    """Whether two lines do the same, in whatever order."""
    done = lambda line: sorted((m.kind, m.source or "", m.targets, m.modes) for m in line if m.kind not in ENDS)
    return done(a) == done(b)


def settled(rules: Any, game: Any, seat: str, line: Line, kinds: frozenset[str]) -> Optional[tuple[Any, Line]]:
    """The position after those moves of ``line`` that are of ``kinds``, made first and by themselves, and these moves; None where one cannot be made so."""
    world, made = game.copied() if hasattr(game, "copied") else None, []
    for move in line:
        if move.kind not in kinds:
            continue
        d = rules.port.decision(world)
        port = rules.port if any(a.id == move.id for a in rules.port.legal(world, d)) else rules.hand
        here = next((a for a in port.legal(world, d) if a.id == move.id and not a.disabled_reason), None) if d and d.seat == seat else None
        if here is None or not port.apply(world, here).ok:
            return None
        made.append(here)
    return world, tuple(made)


def to_the_end(rules: Any, game: Any, seat: str, line: Any, decks: dict[str, str], seed: int) -> float:
    """Whether ``seat`` wins after ``line`` in the deal ``seed`` makes, both sides then played by Regular."""
    world = fork_for_seat(game, seat, rules.port, random.Random(seed))
    rules.play_line(world, seat, line)
    bots = {s: rules.bot(s, deck, "regular", seed_for(seed, s, 0)) for s, deck in decks.items()}
    for bot in bots.values():
        bot.clock = None
    for _ in range(3000):
        over = rules.port.outcome(world)
        if over is not None:
            return 0.5 if over.winner is None else float(over.winner == seat)
        d = rules.port.decision(world)
        rules.port.apply(world, bots[d.seat].decide(world, d, rules.port))
    return 0.5


def fares(rules: Any, game: Any, seat: str, line: Line, decks: dict[str, str], seed: int) -> float:
    """What ``line`` comes to in the deal ``seed`` makes, by the measure this game is given."""
    return to_the_end(rules, game, seat, line, decks, seed) if rules.id in LONG else rules.try_line(game, seat, line, seed)


def weighed_to_the_end(rules: Any, game: Any, seat: str, decks: dict[str, str], line: Line, seed: int) -> dict[str, Any]:
    """``weighed`` for a game of ``LONG``: our search only names the lines, and whole matches say which is best and what it is worth."""
    look, find, count = LONG[rules.id]
    ours = [x for x in rules.lines(game, seat, decks[seat], SECONDS, seed)]
    fared = weigh(rules, game, seat, list(dict.fromkeys([line, *ours])), seed, tries=FIND * (len(ours) + 1) * 2, keep=[line])
    some = [line, *[w.line for w in fared if not same(w.line, line)][:look]]
    end = lambda x, first, many: [to_the_end(rules, game, seat, x, decks, seed + first + n) for n in range(many)]
    found = {x: sum(end(x, 0, find)) / find for x in some}
    best = max(some, key=lambda x: (found[x], x == line))
    own = end(line, 1_000_003, count)
    top = own if best == line else end(best, 1_000_003, count)
    cost, off = spread([a - b for a, b in zip(top, own)])
    mean = lambda got: round(100 * sum(got) / len(got), 1)
    return {"cost": round(100 * cost, 2), "off": round(100 * off, 2), "chance": mean(own), "best": mean(top), "same": best == line, "ways": len(ours), "sure": False,
            "stake": round(100 * (max(found.values()) - min(found.values())), 1), "parts": {}, "line": "; ".join(rules.line(line)), "better": "" if best == line else "; ".join(rules.line(best))}


def weighed(rules: Any, game: Any, seat: str, deck: str, line: Line, seed: int) -> dict[str, Any]:
    """What ``line`` cost, and what there was to choose."""
    ours = [won] if (won := rules.sure(game, seat, SECONDS, seed)) else []
    ours += [x for x in rules.lines(game, seat, deck, SECONDS, seed) if x not in ours]
    kinds, parts, given = PARTS.get(rules.id, ()), {}, {}
    looked = lambda some: weigh(rules, game, seat, some, seed, tries=FIND * len(some) * max(1, (len(some) - 1).bit_length()), keep=[line])
    fared = looked(list(dict.fromkeys([line, *ours])))
    first = fared[0]
    if CLOSED[0] <= first.mean <= CLOSED[1] and not same(first.line, line) and 100 * (first.mean - next(w.mean for w in fared if w.line == line)) >= WORTH:
        so_far: frozenset[str] = frozenset()
        for name, of in kinds[:-1]:
            so_far |= of
            if not any(m.kind in so_far for m in line):
                continue
            after = settled(rules, game, seat, line, so_far)
            if after is None or rules.port.outcome(after[0]) is not None:
                continue
            d = rules.port.decision(after[0])
            more = rules.lines(after[0], seat, deck, SECONDS, seed) if d is not None and d.seat == seat else []
            given[name] = [after[1] + x for x in more[:3]]
        if more := [x for some in given.values() for x in some if x not in ours and x != line]:
            fared = looked(list(dict.fromkeys([line, *(w.line for w in fared[:3]), *more])))
    by = {w.line: w for w in fared}
    best = fared[0].line

    over = not CLOSED[0] <= by[best].mean <= CLOSED[1]  # as good as lost or won: nothing costs anything here, so it is not counted long
    many = FEW if over or same(best, line) else COUNT

    def counted(some: Sequence[Line]) -> dict[Line, list[float]]:
        return {x: [rules.try_line(game, seat, x, seed + 1_000_003 + n) for n in range(many)] for x in dict.fromkeys(some)}

    chosen = {"best": best}
    for name, some in given.items():
        chosen[name] = max([line, *(x for x in some if x in by)], key=lambda x: by[x].mean)
    got = counted([line, *chosen.values()]) if not same(best, line) else counted([line])
    own = got[line]
    top = got.get(best, own)
    apart = [a - b for a, b in zip(top, own)]
    cost = sum(apart) / len(apart)
    mean = lambda x: sum(got.get(x, own)) / many
    if kinds and not same(best, line):  # each part against the one settled before it
        before = mean(best)
        for name, _ in kinds[:-1]:
            if name in given:
                now = mean(chosen[name])
                parts[name], before = round(100 * (before - now), 2), now
        parts[kinds[-1][0]] = round(100 * (before - mean(line)), 2)
    others = sorted((w.mean for w in fared if w.line in ours), reverse=True)
    return {"cost": round(100 * cost, 2), "off": round(200 * sqrt(sum((d - cost) ** 2 for d in apart)) / len(apart), 2), "chance": round(100 * mean(line), 1),
            "best": round(100 * mean(best), 1), "same": same(best, line), "ways": len(ours), "sure": bool(won), "stake": round(100 * (others[0] - others[-1]), 1) if others else 0.0,
            "parts": parts, "line": "; ".join(rules.line(line)), "better": "" if same(best, line) else "; ".join(rules.line(best))}


def measured(setup: Any, log: Sequence[str], since: int = 0) -> list[dict[str, Any]]:
    """Every decision of the guest's in one match, or those begun after ``since`` moves."""
    rules = table_game(setup.game)
    match, out = school.no_clock(Match("measured", setup)), []
    deck, decks = setup.decks[setup.guest], dict(zip(match.seats, setup.decks))
    for n, (game, line) in enumerate(decisions(match, log)):
        if len(match.log) - len(line) < since:
            continue
        board = rules.board(game, match.guest)
        d = rules.port.decision(game)
        able = [a for a in rules.port.legal(game, d)]
        if len(able) < 2:
            continue
        seed = seed_for(setup.seed, f"measure:{n}", 0)
        row = weighed_to_the_end(rules, game, match.guest, decks, line, seed) if rules.id in LONG else weighed(rules, game, match.guest, deck, line, seed)
        out.append({"n": n, "turn": board.get("turn"), "phase": "mulligan" if school.starting(board) else "main", **row})
    return out


# ── a run ────────────────────────────────────────────────────────────────────
def one(path: str) -> str:
    path = Path(path)
    kept = school.read(path)
    rows = measured(school.setup_of(kept), kept["log"])
    school.write(path.with_name(f"{path.stem}.cost.json"), json.dumps(rows))
    return f"{path.parent.name} {path.stem}: {sum(r['cost'] for r in rows) / max(1, len(rows)):.1f} a decision over {len(rows)}, {'won' if kept['over']['won'] else 'lost'}"


# ── our own bots on the same scale ───────────────────────────────────────────
def bot_match(job: tuple[dict[str, Any], int, int, str]) -> dict[str, Any]:
    fields, learner, k, who = job
    setup = school.Run(**fields).setup(learner, k)
    rules = table_game(setup.game)
    match = school.no_clock(Match("bot", setup))
    seed = seed_for(setup.seed, f"measured {who}", 0)
    if who == "random":
        rng = random.Random(seed)
        pick = lambda d: rng.choice(rules.port.legal(match.game, d))
    else:
        bot = rules.bot(match.guest, setup.decks[setup.guest], who, seed)
        bot.clock = None
        pick = lambda d: bot.decide(match.game, d, rules.port)
    while match.ended is None and len(match.log) < 3000:
        if match.bot_to_move:
            match.foe_step()
        else:
            match.act(pick(rules.port.decision(match.game)).id, match.guest)
    over = match.ended
    return {"who": who, "learner": learner, "k": k, "won": over is not None and over.winner == match.guest, "rows": measured(setup, match.log)}


def spread(xs: Sequence[float]) -> tuple[float, float]:
    """The mean and its 95% margin."""
    n = len(xs)
    m = sum(xs) / n
    return m, 1.96 * sqrt(sum((x - m) ** 2 for x in xs) / max(1, n - 1) / n)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run", nargs="?")
    p.add_argument("--bots", nargs=3, metavar=("GAME", "DECK", "FOES"))
    p.add_argument("--who", default="hard,regular,random")
    p.add_argument("--matches", type=int, default=40)
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--cores", type=int, default=6)
    p.add_argument("--part", default="1/1", help="2/3: the second of three machines at the same run")
    a = p.parse_args()
    with ProcessPoolExecutor(a.cores) as pool:
        if a.bots:
            game, deck, foes = a.bots
            fields = {"game": game, "deck": deck, "foes": foes.split(","), "seed": a.seed}
            out = school.HOME / f"bots-{game}-{deck}.jsonl"
            jobs = [(fields, 1 + n // 20, 1 + n % 20, who) for who in a.who.split(",") for n in range(a.matches)]
            got: dict[str, list[dict]] = {}
            with open(out, "w") as lines:
                for row in (f.result() for f in as_completed([pool.submit(bot_match, j) for j in jobs])):
                    lines.write(json.dumps(row) + "\n")
                    got.setdefault(row["who"], []).append(row)
            for who, rows in got.items():
                m, off = spread([sum(r["cost"] for r in x["rows"]) / len(x["rows"]) for x in rows])
                w, w_off = spread([float(x["won"]) for x in rows])
                print(f"{who}: {m:.2f} +-{off:.2f} a decision, won {100 * w:.0f} +-{100 * w_off:.0f} of 100 ({len(rows)} matches)")
            return
        folder, _ = school.open_run(a.run)
        todo = [str(path) for own in school.learners(folder) for _, path, _ in school.matches(own) if not path.with_name(f"{path.stem}.cost.json").exists()]
        part, parts = map(int, a.part.split("/"))
        todo = [path for path in todo if zlib.crc32("/".join(Path(path).parts[-2:]).encode()) % parts == part - 1]
        for f in as_completed([pool.submit(one, path) for path in todo]):
            print(f.result(), flush=True)


if __name__ == "__main__":
    main()
