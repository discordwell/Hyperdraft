"""What whole matches say about the balance of a card game: our own bots on both seats, every match written down.

    python scripts/table/count.py hearthstone                       a minute of matches, and the page they make
    python scripts/table/count.py hearthstone --seconds 900 --out ~/data      goes on from what ``~/data/hearthstone.jsonl`` holds
    python scripts/table/count.py hearthstone --page --out ~/data   only the page (``count_page.py``)
    python scripts/table/count.py all --page --out ~/data           every game that has a file there, side by side

Two sit in the four seats: a first-timer who knows such games, which is Regular (it plans its own turn and hardly looks at the
answer), and the strongest, which is Hard with nobody waiting for it. Every pairing of two different decks is played by
Regular against Regular, each against the other, and Hard against Hard, as often as each other. Every sixteenth match is two
``Dawdler``s, who never end a turn while they can do something else: whether a turn can go on for ever.

In every match it is written what each seat did in each turn, and when each card came to a hand, when it left it and how. In
every third (``--every``) the game is also asked how it stands whenever a turn begins, once through the eyes of each side:
``TableGame.try_line`` deals anew what that side cannot see, lets quick players go on, and says the chance. That is the same call for all games,
and it neither changes the match nor the dice of its bots (``tests/table/test_count.py``).

It runs at nice 10 in three processes at most and stands back while the machine's load is over 12. Stop it whenever you like:
a line stands for a finished match, and the next run goes on with those that are missing.
"""
from __future__ import annotations

import argparse
import contextlib
import gc
import io
import json
import multiprocessing as mp
import os
import random
import sys
import time
import traceback
from collections import Counter as Counts
from pathlib import Path
from typing import Any, Iterator, Optional, Sequence

sys.path[:0] = [str(Path(__file__).resolve().parents[n]) for n in (2, 1, 0)]

with contextlib.redirect_stdout(io.StringIO()):  # the card sets say how many they are
    from src.ai.core import bench
    from src.ai.core.fork import fork_for_seat
    from src.ai.core.port import Action, Decision
    from src.ai.core.seeds import bot_rng, seed_for
    from src.ai.core.uncollected import uncollected
    from src.engine.faults import raising
    from src.table.game import GAME_IDS, TableGame, table_game
    from src.table.ids import Counter, counted

SCP_TRIES = 1000  # Hard's 4000 take a minute a match, and the decks were made even by counts with 800 to 2000
KINDS = ("rr", "rh", "hr", "hh")
DEALS = {"mtg": 4, "clankers": 8, "cats": 16, "pokemon": 16}  # of what is hidden, for one look at how it stands
ROUGH, BEST = 4, 5  # the first look at every move of a turn, and how many of them get a second one
LOOKS = {"mtg": 0.1}  # in how many of the turns every first move is weighed (0.15)
ENDLESS = 300  # moves in one turn, and it is stopped
IDLE = 10**6  # from this number on every match is the dawdlers'

RESTS = frozenset({"end", "end_turn", "pass"})
ENDS = {"kindling": RESTS | {"attack"}, "pokemon": RESTS | {"attack"}}  # an attack ends the turn there
PLAYS = frozenset({"play", "cast", "land", "act", "lay", "door", "launch", "lead", "answer", "build", "weld", "run", "set up", "set",
                   "summon", "call", "use", "bench", "energy", "evolve"})
BURNS = frozenset({"burn", "feed"})  # the card is paid away, for mana or light
UNNAMED = frozenset({"lay", "door"})  # SCP: the move does not say which card it lays face down

#: Where a card stands that is in play, in the fields of the board.
TABLE = ("active", "bench", "monsters", "backs", "minions", "creatures", "robots", "boats")

#: What a turn did and what had been saved for it, in the fields of the board that say it: of a list, how much lies in it.
SHOWN = {"hearthstone": ("life", "stones", "minions", "hand_size"), "draft": ("life", "lands", "creatures", "hand_size"), "kindling": ("candles", "bench", "hand_size"),
         "scp": ("score", "money", "table", "hand_size"), "depths": ("hull", "torpedoes", "sonar", "boats", "hand_size"), "minecraft": ("health", "oil", "hand_size"),
         "cats": ("score",), "clankers": ("workshop", "compute", "robots", "hand_size"), "yugioh": ("life", "monsters", "backs", "hand_size"),
         "pokemon": ("prizes_left", "bench", "hand_size"), "finance": ("capital", "cash", "debt", "floor", "hand_size"), "mtg": ("life", "lands", "creatures", "hand_size")}


class Endless(Exception):
    """A turn that went on for ``ENDLESS`` moves."""


def shown(game: str, board: dict[str, Any]) -> list[Optional[int]]:
    """``SHOWN`` of both sides, whoever looks first."""
    held = [board[side].get(name) for side in ("you", "foe") for name in SHOWN[game]]
    return [sum(x is not None for x in v) if isinstance(v, list) else v for v in held]


class Book:
    """One match as it is written down. It is the meter of the registry's ``play``, so it knows whose turn it is."""

    def __init__(self, rules: TableGame, seats: Sequence[str], seed: int, judged: bool, watch_places: bool = False):
        self.rules, self.seats, self.seed, self.judged, self.watch_places = rules, list(seats), seed, judged, watch_places
        self.dice = random.Random(seed)
        self.deals = DEALS.get(rules.id, 12)
        self.asked: tuple[int, Optional[str], Optional[int]] = (0, None, None)
        self.key: Optional[tuple[Optional[int], int]] = None  # the turn, and whose it is
        self.turns: list[dict[str, Any]] = []
        self.held: tuple[list, list] = ([], [])  # a card's stay in a hand: name, its owner's turn when it came, when it went, how
        self.own = [0, 0]  # turns each has begun
        self._hands: tuple[dict, dict] = ({}, {})
        self._did: list[Optional[tuple[Action, list]]] = [None, None]  # by each since its hand was last looked at
        self._begun: list[Optional[str]] = [None, None]  # a card each has begun to play, which lies in the hand until all is chosen
        self._stood = [Counts(), Counts()]  # names of what each had on the table then
        self._cards: dict[str, Any] = {}
        self._times: dict[tuple, int] = {}
        self._places: set[int] = set()

    @contextlib.contextmanager
    def call(self, seat: int, kind: Optional[str] = None, turn: Optional[int] = None) -> Iterator[None]:
        self.asked = (seat, kind, turn)
        yield

    def before(self, game: Any, d: Decision, port: Any) -> None:
        seat, kind, turn = self.asked
        new = kind == "main" and (turn, seat) != self.key
        if self.key is None and not new:
            return  # hands are still changed
        board = self.rules.board(game, self.seats[seat])
        if new:
            opening = self.key is None
            self._over(game)
            self.key = (turn, seat)
            self.own[seat] += 1
            self._begun[seat] = None
            self._look(seat, board)
            if opening:
                self._look(1 - seat, self.rules.board(game, self.seats[1 - seat]))
            row: dict[str, Any] = {"turn": turn, "seat": seat, "moves": [], "was": shown(self.rules.id, board)}
            if self.judged:
                row["eyes"] = [round(self.chance(game, s), 3) for s in (0, 1)]
                if self.dice.random() < LOOKS.get(self.rules.id, 0.15):
                    row["ways"] = self._ways(game, seat, d, port)
            self.turns.append(row)
            self._times, self._places = {}, set()
        else:
            self._look(seat, board)
        self._cards = board["cards"]
        if self.watch_places and kind == "main":
            place = hash(json.dumps([board, self.rules.board(game, self.seats[1 - seat])], sort_keys=True))
            if place in self._places:
                self.turns[-1]["same"] = self.turns[-1].get("same", 0) + 1
            self._places.add(place)

    def after(self, action: Action) -> None:
        if self.key is None:
            return
        seat, row = self.asked[0], self.turns[-1]
        entry = [int(seat == self.key[1]), action.kind, (self._cards.get(action.source) or {}).get("name"), int(action.source in self._hands[seat]), action.label]
        self._did[seat] = (action, entry)
        if entry[3] and action.kind in PLAYS:
            self._begun[seat] = action.source
        if action.kind in RESTS:
            return
        row["moves"].append(entry)
        if entry[0]:
            what = (action.kind, action.source)
            self._times[what] = self._times.get(what, 0) + 1
            if self._times[what] > row.get("again", [1])[0]:
                row["again"] = [self._times[what], action.kind, entry[2]]
            if sum(self._times.values()) >= ENDLESS:
                raise Endless

    def close(self, game: Any) -> None:
        """The match is over."""
        self._over(game)
        for seat in (0, 1):
            self._look(seat, self.rules.board(game, self.seats[seat]))

    def chance(self, game: Any, seat: int, line: Sequence[Action] = (), deals: int = 0, salt: str = "") -> float:
        """How it stands for ``seat`` after ``line``, by what it may know."""
        deals = deals or self.deals
        with counted(Counter(1 << 24)):  # what is only looked at uses up none of the match's ids
            return sum(self._tried(game, self.seats[seat], line, seed_for(self.seed, f"{len(self.turns)}{salt}", k)) for k in range(deals)) / deals

    def _tried(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> float:
        if not line or self.rules.id != "mtg":
            return self.rules.try_line(game, seat, line, seed)
        world = fork_for_seat(game, seat, self.rules.port, random.Random(seed))  # Magic's own way is for a person's seat, and bots sit here
        self.rules.port.apply(world, line[0])
        return self.rules.play_out(world, seat, seed)

    def _over(self, game: Any) -> None:
        if self.turns:
            self.turns[-1]["is"] = shown(self.rules.id, self.rules.board(game, self.seats[self.turns[-1]["seat"]]))

    def _look(self, seat: int, board: dict[str, Any]) -> None:
        hand, mine, did = board["you"].get("hand") or [], self._hands[seat], self._did[seat]
        stand = Counts(board["cards"][c]["name"] for field in TABLE for c in _listed(board["you"].get(field)) if c in board["cards"])
        new, self._stood[seat] = stand - self._stood[seat], stand
        for card in [c for c in mine if c not in hand]:
            row = mine.pop(card)
            how = "played" if card == self._begun[seat] else _left(did and did[0], card)
            if how == "lost" and new[row[0]] > 0:  # another card put it on the table: a Charizard by Rare Candy
                how, new[row[0]] = "played", new[row[0]] - 1
            row[2:] = [self.own[seat], how]
            if did and row[3] == "played" and did[1][2] is None:
                did[1][2:4] = [row[0], 1]
        for card in hand:
            if card not in mine:
                mine[card] = [board["cards"][card]["name"], self.own[seat], None, None]
                self.held[seat].append(mine[card])
        self._did[seat] = None

    def _ways(self, game: Any, seat: int, d: Decision, port: Any) -> dict[str, Any]:
        """Every first move of this turn: how many, what the best few are worth, and what the worst is."""
        apart: dict[tuple, Action] = {}
        for a in port.legal(game, d):
            if a.disabled_reason is None:
                apart.setdefault((a.kind, a.source, a.targets, a.modes, a.x), a)  # where it is put is no other move
        if len(apart) < 2:
            return {"n": len(apart)}
        rough = sorted(((self.chance(game, seat, [a], ROUGH, "rough"), n, a) for n, a in enumerate(apart.values())), key=lambda x: (-x[0], x[1]))
        best = sorted((self.chance(game, seat, [a], self.deals, "again") for _, _, a in rough[:BEST]), reverse=True)
        return {"n": len(apart), "best": [round(v, 3) for v in best], "worst": round(min(best[-1], rough[-1][0]), 3)}


def _listed(cards: Any) -> list[str]:
    return [c for c in (cards if isinstance(cards, list) else [cards]) if isinstance(c, str)]


def _left(did: Optional[Action], card: str) -> str:
    """How a card left a hand: "played", "burned" for what it pays, "given" by its owner's choice, or "lost"."""
    if did is None:
        return "lost"
    if did.source == card:
        return "played" if did.kind in PLAYS else "burned" if did.kind in BURNS else "given"
    return "played" if did.source is None and did.kind in UNNAMED else "lost"


class Watched:
    """A bot whose moves are written into a ``Book``."""

    def __init__(self, bot: Any, book: Book):
        self.bot, self.book = bot, book

    def decide(self, game: Any, d: Decision, port: Any) -> Action:
        self.book.before(game, d, port)
        action = self.bot.decide(game, d, port)
        self.book.after(action)
        return action


class Dawdler:
    """Never ends its turn while it can do something else, and likes to do again what it has done."""

    def __init__(self, dice: random.Random, ends: frozenset):
        self.dice, self.ends, self.done = dice, ends, set()

    def decide(self, game: Any, d: Decision, port: Any) -> Action:
        moves = [a for a in port.legal(game, d) if a.disabled_reason is None]
        if d.kind != "main":
            return self.dice.choice(moves)
        moves = [a for a in moves if a.kind not in self.ends] or moves
        again = [a for a in moves if (a.kind, a.source) in self.done]
        action = self.dice.choice(again if again and self.dice.random() < 0.6 else moves)
        self.done.add((action.kind, action.source))
        return action


# ---------------------------------------------------------------- the matches
def maker(registry: Any, kind: str) -> Any:
    """Who sits there: "r" the first-timer, "h" the strongest."""
    if kind == "h" and registry.GAME == "scp":
        from src.ai.scp.bot import Bot
        return lambda s, deck: lambda seat: Bot(seat, "hard", bot_rng(s), tries=SCP_TRIES)
    return registry.BOTS["regular" if kind == "r" else "hard"]


def pairs(registry: Any, rules: TableGame) -> list[tuple[str, str]]:
    """Every two different decks, each of them in either seat where the game lets it."""
    listed = [tuple(p) for p in registry.pairings() if p[0] != p[1]]
    return list(dict.fromkeys(listed + [(b, a) for a, b in listed if rules.seat_for(a) is None and rules.seat_for(b) is None]))


def job(registry: Any, rules: TableGame, n: int, seed: int, every: int) -> dict[str, Any]:
    """The ``n``th match. Whatever is reached of them is a fair part of all pairings and seats."""
    listed = pairs(registry, rules)
    if n >= IDLE or n % 16 == 15:
        dice = random.Random(seed_for(seed, "dawdle", n))
        return {"n": n, "kind": "dd", "decks": dice.choice(listed), "round": n, "judged": False}
    whole, m = [(p, k) for p in listed for k in KINDS], n - n // 16
    round_, at = divmod(m, len(whole))
    random.Random(seed_for(seed, "order", round_)).shuffle(whole)
    return {"n": n, "kind": whole[at][1], "decks": whole[at][0], "round": round_, "judged": m % every == 0}


def play(registry: Any, rules: TableGame, job: dict[str, Any], seed: int, bots: Optional[Sequence[Any]] = None) -> dict[str, Any]:
    """One match, as the line it is written down as. ``bots`` play in place of the ``kind`` it names."""
    (a, b), kind, begun = job["decks"], job["kind"], time.time()
    matchup, record = f"{registry.GAME}:{kind}:{a}|{b}", {**job, "winner": None, "cause": None}  # no two matches on one deal: each counts for itself
    try:
        with raising(), counted(Counter()), contextlib.redirect_stdout(io.StringIO()):  # the same ids again: the same match again
            if bots is None and kind == "dd":
                ends = ENDS.get(rules.id, RESTS)
                bots = [lambda s, deck: lambda seat: Dawdler(random.Random(s), ends)] * 2
            elif bots is None:
                bots = [maker(registry, k) for k in kind]
            made = [make(seed_for(seed, f"{matchup}:{seat}", job["round"]), deck) for seat, (make, deck) in enumerate(zip(bots, (a, b)))]
            match = registry.build_match(seed_for(seed, matchup, job["round"]), a, b, *made)
            book = Book(rules, list(match.bots), seed_for(seed, matchup, job["round"]), job["judged"], watch_places=kind == "dd")
            for seat, bot in match.bots.items():
                match.bots[seat] = Watched(bot, book)
            try:
                played = registry.play(match, registry.CAPS, book)
                record.update(winner=played.winner, cause=played.cause, turns=played.turns)
            except Endless:
                record.update(cause="endless")
            book.close(match.game)
            record.update(first=book.turns[0]["seat"] if book.turns else None, rows=book.turns, shown=SHOWN[rules.id], held=book.held, casts=registry.casts(match))
    except Exception:
        record["error"] = traceback.format_exc()
    record["s"] = round(time.time() - begun, 2)
    return record


def _worker(args: argparse.Namespace, registry: Any, rules: TableGame, missing: Sequence[int], turn: Any, until: float, out: Any) -> None:
    while True:
        while os.getloadavg()[0] > args.load and time.time() < until:
            time.sleep(5)
        with turn.get_lock():
            at = turn.value
            turn.value += 1
        if at >= len(missing) or time.time() >= until:
            break
        with uncollected():  # switched off for a whole match, one of Magic kept 7 GB of thrown-away games (2026-12-28)
            out.put(play(registry, rules, job(registry, rules, missing[at], args.seed, args.every), args.seed))
        gc.collect()
    out.put(None)


def run(args: argparse.Namespace, file: Path) -> None:
    """Play on from what ``file`` holds."""
    os.nice(max(0, 10 - os.nice(0)))
    with contextlib.redirect_stdout(io.StringIO()):
        registry, rules = bench.load(args.game), table_game(args.game)
        for deck in {d for p in registry.pairings() for d in p}:  # load the cards once, before the workers part
            registry.deck_list(deck)
    done = {r["n"] for r in read(file)}
    most, start = args.matches or 100_000, IDLE if args.dawdlers else args.first
    missing = [n for n in range(start, start + len(done) + most) if n not in done][:most]
    ctx = mp.get_context("fork")
    turn, out, until = ctx.Value("i", 0), ctx.Queue(), time.time() + args.seconds
    workers = [ctx.Process(target=_worker, args=(args, registry, rules, missing, turn, until, out), daemon=True) for _ in range(args.cores)]
    for w in workers:
        w.start()
    ended = 0
    with file.open("a") as lines:
        while ended < len(workers) and time.time() < until + args.grace:
            try:
                record = out.get(timeout=1)
            except Exception:  # empty
                if not any(w.is_alive() for w in workers):
                    break
                continue
            if record is None:
                ended += 1
                continue
            lines.write(json.dumps(record, separators=(",", ":")) + "\n")
            lines.flush()
    for w in workers:
        if w.is_alive():
            w.terminate()


def read(file: Path) -> list[dict[str, Any]]:
    if not file.exists():
        return []
    found = []
    for line in file.read_text().splitlines():
        try:
            found.append(json.loads(line))
        except ValueError:
            pass  # cut off when the run was stopped
    return found


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("game", help="a game's id; with --page also `all`")
    parser.add_argument("--matches", type=int, default=0, help="at most this many more")
    parser.add_argument("--seconds", type=float, default=45, help="how long to begin new ones (45)")
    parser.add_argument("--first", type=int, default=0, help="the number of the first match: two machines at one game begin far apart (0)")
    parser.add_argument("--dawdlers", action="store_true", help="play only the matches of those who never end a turn")
    parser.add_argument("--every", type=int, default=3, help="ask the game how it stands in one match of so many (3)")
    parser.add_argument("--cores", type=int, choices=(1, 2, 3), default=3)
    parser.add_argument("--load", type=float, default=12, help="stand back while the machine's load is over this (12)")
    parser.add_argument("--grace", type=float, default=90, help="seconds a match under way gets when the time is up (90)")
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--out", type=Path, default=Path("/tmp/count"), help="the folder of the data, GAME.jsonl")
    parser.add_argument("--page", action="store_true", help="play nothing, print the page")
    args = parser.parse_args(argv)
    from count_page import page, side_by_side
    if args.game == "all":
        if not args.page:
            parser.error("all games at once only with --page")
        print("\n".join(side_by_side((game, table_game(game).name, _named(game, args.out)) for game in GAME_IDS if (args.out / f"{game}.jsonl").exists())))
        return 0
    args.out.mkdir(parents=True, exist_ok=True)
    file = args.out / f"{args.game}.jsonl"
    if not args.page:
        run(args, file)
    print(page(args.game, _named(args.game, args.out)))
    return 0


def _named(game: str, folder: Path) -> list[dict[str, Any]]:
    """A game's matches with the decks called as the table calls them."""
    with contextlib.redirect_stdout(io.StringIO()):
        names = {d.id: d.name for d in table_game(game).decks()}
    return [{**m, "decks": [names.get(d, d) for d in m["decks"]]} for m in read(folder / f"{game}.jsonl")]


if __name__ == "__main__":
    sys.exit(main())
