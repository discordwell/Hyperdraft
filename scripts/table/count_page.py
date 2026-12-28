"""The page ``count.py`` prints: five answers about one game, each number with its 95% margin and what it stands on."""
from __future__ import annotations

from collections import Counter, defaultdict
from itertools import combinations
from statistics import mean, median
from typing import Any, Iterable, Iterator, Mapping, Optional, Sequence

from count import ENDLESS, PLAYS, SHOWN
from yardstick import margin

SEATS = (("r", "r", "Regular v Regular"), ("r", "h", "Regular v Hard"), ("h", "r", "Hard v Regular"), ("h", "h", "Hard v Hard"))
OVER = 0.9
CLEAR = 0.10  # a first move so far ahead of the second is clearly best
ALIKE = 0.03  # no two first moves further apart: there was nothing to decide
GREAT = 0.30  # of the chance to win, gained in one turn
TRICKS = PLAYS - {"land", "energy"}  # everybody plays one of these a turn
OFTEN = 33  # great turns with one trick in a hundred matches, and it rules the game
FEW = 30  # stays in a hand, or matches, below which a card is not spoken of

Match = dict[str, Any]


def of100(scores: Sequence[float]) -> str:
    return f"{100 * mean(scores):.0f} ±{100 * margin(scores):.0f} ({len(scores)})" if scores else "-"


def points(m: Match, seat: int) -> float:
    return 0.5 if m["winner"] is None else float(m["winner"] == seat)


def sound(matches: Iterable[Match]) -> list[Match]:
    """Those of our two bots that came to an end."""
    return [m for m in matches if not m.get("error") and m["kind"] != "dd"]


def weighable(good: Iterable[Match]) -> list[Match]:
    return [m for m in good if m["judged"] and m["winner"] is not None and m["rows"]]


def uneven(pair: Mapping[Any, Sequence[float]]) -> list[Any]:
    """The pairings surely beyond 60 to 40. Among so many, two wins of two are luck."""
    return [k for k, got in pair.items() if len(got) >= 8 and mean(got) - margin(got) > 0.6]


def page(game: str, matches: list[Match]) -> str:
    broke = [m for m in matches if m.get("error")]
    good = sound(matches)
    if not good:
        return f"# {game}: no matches\n" + "".join(m["error"] for m in broke[:1])
    judged = [m for m in good if m["judged"]]
    capped = sum(m["winner"] is None for m in good)
    out = [f"# {game}: {len(good)} matches, {len(judged)} of them judged turn by turn", "",
           "Regular's bot is the first-timer who knows such games, Hard's (nobody waiting for it) the strongest. "
           "`52 ±7 (180)`: 52 of 100, between 45 and 59 with 95% certainty, from 180 matches."
           + (f" {capped} ended without a winner." if capped else "") + (f" **{len(broke)} broke**, the first: `{broke[0]['error'].strip().splitlines()[-1][:200]}`" if broke else ""), ""]
    for part in (decks, cards, over, great, lengths):
        out += [*part(game, matches if part is lengths else good), ""]
    return "\n".join(out)


# ---------------------------------------------------------------- 1
def decks(game: str, good: list[Match]) -> Iterator[str]:
    cell: dict[tuple[str, str], list[float]] = defaultdict(list)
    pair: dict[tuple[str, str], list[float]] = defaultdict(list)
    for m in good:
        for seat in (0, 1):
            cell[m["decks"][seat], m["kind"][seat] + m["kind"][1 - seat]].append(points(m, seat))
            pair[m["decks"][seat], m["decks"][1 - seat]].append(points(m, seat))
    names = sorted({d for d, _ in cell}, key=lambda d: -mean([s for (e, _), got in cell.items() if e == d for s in got]))
    yield "## 1. Who wins with what"
    yield ""
    yield "| Deck | " + " | ".join(words for *_, words in SEATS) + " | all four |"
    yield "|---|" + "---|" * 5
    for d in names:
        whole = [s for *k, _ in SEATS for s in cell[d, "".join(k)]]
        yield f"| {d} | " + " | ".join(of100(cell[d, a + b]) for a, b, _ in SEATS) + f" | {of100(whole)} |"
    weak = {d: cell[d, "rh"] for d in names}
    base = [s for got in weak.values() for s in got]
    yield ""
    yield f"- Regular beats Hard {of100(base)}. " + "; ".join(
        [f"**{d} wins by itself**: {of100(got)}" for d, got in weak.items() if got and mean(got) - margin(got) > 0.5]
        or ["No deck wins that surely more often than not"]) + "."
    far = [(d, got) for d, got in weak.items() if got and abs(mean(got) - mean(base)) > margin(got)]
    if far:
        yield "- Further from that than luck explains, in the first-timer's hands against Hard: " + "; ".join(f"{d} {of100(got)}" for d, got in far) + "."
    listed = sorted(((mean(got), a, b, got) for (a, b), got in pair.items() if mean(got) > 0.5), reverse=True, key=lambda x: x[0])
    far_off = set(uneven(pair))
    sure = [x for x in listed if x[1:3] in far_off]
    yield (f"- Pairings surely beyond 60 to 40 (all four seats together): {len(sure)} of {len(pair) // 2}. " if pair else "") + "; ".join(
        f"{a} over {b} {of100(got)}" for _, a, b, got in sure[:8])
    if len(sure) < 3:
        yield "- The most uneven: " + "; ".join(f"{a} over {b} {of100(got)}" for _, a, b, got in listed[:4]) + "."
    yield f"- Who begins wins {of100([points(m, m['first']) for m in good if m['first'] is not None])}."
    causes = Counter(m["cause"] for m in good)
    if len(causes) < 40:
        yield "- How they end: " + ", ".join(f"{cause} {100 * n / len(good):.0f}%" for cause, n in causes.most_common(6)) + "."


# ---------------------------------------------------------------- 2
def cards(game: str, good: list[Match]) -> Iterator[str]:
    stays: dict[tuple[str, str], list[list]] = defaultdict(list)
    won: dict[str, list[float]] = defaultdict(list)
    played: dict[tuple[str, str], list[float]] = defaultdict(list)
    came: dict[tuple[str, str], list[float]] = defaultdict(list)
    grounds: set[Optional[str]] = set()  # what everybody plays one of a turn tells nothing
    for m in good:
        for seat in (0, 1):
            deck, own = m["decks"][seat], sum(row["seat"] == seat for row in m["rows"])
            won[deck].append(points(m, seat))
            for name, at, gone, how in m["held"][seat]:
                stays[deck, name].append([how or "left", (own if gone is None else gone) - at])
            for name in {h[0] for h in m["held"][seat]}:
                came[deck, name].append(points(m, seat))
            for name in {h[0] for h in m["held"][seat] if h[3] == "played"}:
                played[deck, name].append(points(m, seat))
        grounds.update(e[2] for row in m["rows"] for e in row["moves"] if e[1] in ("land", "energy"))
    yield "## 2. Which cards nobody plays"
    yield ""
    rows = []
    for (deck, name), got in stays.items():
        how = Counter(h for h, _ in got)
        if len(got) >= FEW:
            rows.append((how["played"] / len(got), deck, name, len(got), how, mean(t for _, t in got)))
    rows.sort(key=lambda r: r[0])
    fuel = [r for r in rows if not r[4]["played"] and r[4]["burned"] >= r[3] / 2]  # stones, traps laid face down, and what nobody wants but to burn
    rows = [r for r in rows if r not in fuel]
    all_ = Counter(h for got in stays.values() for h, _ in got)
    whole = sum(all_.values())
    yield (f"Of {whole} cards that came to a hand, {100 * all_['played'] / whole:.0f} in 100 were played"
           + (f", {100 * all_['burned'] / whole:.0f} burned or fed" if all_["burned"] else "") + f", {100 * all_['left'] / whole:.0f} still lay there at the end. The ten least played, and then the six that lay there at the end most often:")
    yield ""
    yield "| Card (deck) | came to a hand | played | burned | thrown or lost | there at the end | turns it lay |"
    yield "|---|---|---|---|---|---|---|"
    kept = sorted(rows[10:], key=lambda r: -r[4]["left"] / r[3])[:6]
    for share, deck, name, n, how, lay in rows[:10] + kept:
        yes = [1.0] * how["played"] + [0.0] * (n - how["played"])
        yield (f"| {name} ({deck}) | {n} | {100 * share:.0f} ±{100 * margin(yes):.0f} | {100 * how['burned'] / n:.0f} | {100 * (how['given'] + how['lost']) / n:.0f} "
               f"| {100 * how['left'] / n:.0f} | {lay:.1f} |")
    yield ""
    if fuel:
        yield "Never played, only burned or fed (of 100 that came to a hand): " + ", ".join(f"{name} ({deck}) {100 * how['burned'] / n:.0f}" for _, deck, name, n, how, _ in fuel) + "."
        yield ""
    yield ("What goes with winning, and with losing (goes with, not causes: a card for a long match is played in long matches). Points of 100 above or below the deck's own share, "
           "in matches where it was played; behind it the same for matches where it only came to the hand, which is luck alone:")
    yield ""
    yield "| Deck | goes most with winning | goes most with losing |"
    yield "|---|---|---|"
    for deck in sorted(won):
        base = mean(won[deck])
        ranked = sorted(((mean(got) - base, name, got) for (d, name), got in played.items() if d == deck and len(got) >= FEW and name not in grounds), key=lambda x: x[0])
        if len(ranked) < 2:
            continue
        cell = [f"{name} {100 * by:+.0f} ±{100 * margin(got):.0f} ({len(got)}); in hand {100 * (mean(came[deck, name]) - base):+.0f} ±{100 * margin(came[deck, name]):.0f}"
                for by, name, got in (ranked[-1], ranked[0])]
        yield f"| {deck} | {cell[0]} | {cell[1]} |"


# ---------------------------------------------------------------- 3
def stands(m: Match) -> list[float]:
    """The later winner's chance at the start of each turn, half through its own eyes and half through the other's."""
    w = m["winner"]
    return [(row["eyes"][w] + 1 - row["eyes"][1 - w]) / 2 for row in m["rows"]]


def sealed(path: Sequence[float]) -> int:
    """The first turn (from 0) from which on the later winner never fell below ``OVER``; ``len(path)`` when it was open to the end."""
    at = len(path)
    while at and path[at - 1] >= OVER:
        at -= 1
    return at


def over(game: str, good: list[Match]) -> Iterator[str]:
    yield "## 3. Where a match is over before it asks anything"
    yield ""
    judged = weighable(good)
    if not judged:
        yield "Nothing was judged."
        return
    yield "| Seats | matches | turns | over after turn | turns after it | over by turn 4 | open to the last turn | winner had been under 40 | under 25 |"
    yield "|---|---|---|---|---|---|---|---|---|"
    for kinds, words in ((("rr",), "Regular v Regular"), (("rh", "hr"), "one of each"), (("hh",), "Hard v Hard"), (("rr", "rh", "hr", "hh"), "all")):
        some = [m for m in judged if m["kind"] in kinds]
        if some:
            paths = [stands(m) for m in some]
            at = [sealed(p) for p in paths]
            yield (f"| {words} | {len(some)} | {median(map(len, paths)):.0f} | {median(at):.0f} | {median(len(p) - a for p, a in zip(paths, at)):.0f} | {of100([float(a <= 4) for a in at])} "
                   f"| {of100([float(a >= len(p)) for p, a in zip(paths, at)])} | {of100([float(min(p) < .4) for p in paths])} | {of100([float(min(p) < .25) for p in paths])} |")
    yield ""
    ways = [(row["ways"], sum((row["eyes"][0], 1 - row["eyes"][1])) / 2) for m in good if m["judged"] for row in m["rows"] if "ways" in row]
    for words, some in (("While the match was open (10 to 90)", [w for w, p in ways if 0.1 < p < 0.9]), ("After it was not", [w for w, p in ways if not 0.1 < p < 0.9])):
        if some:
            kinds = Counter(way(w) for w in some)
            yield (f"- {words}, {len(some)} turns, by the first move: " + ", ".join(
                f"{name} {of100([float(way(w) == name) for w in some]).split(' (')[0]}" for name in ("only one move", "one clearly best", "nothing to decide", "a choice"))
                + f". {median(w['n'] for w in some):.0f} moves to choose from." if kinds else "")
    said: dict[int, list[float]] = defaultdict(list)
    for m in judged:
        for p in stands(m):
            said[min(9, int(10 * max(p, 1 - p)))].append(float(p >= 0.5))
    yield ("- Is its judgement to be trusted? Of the turns where it gave a side 50 to 60, 60 to 70 and so on to 90 to 100, that side won "
           + ", ".join(f"{100 * mean(said[k]):.0f}" for k in sorted(said)) + f" in 100 ({sum(map(len, said.values()))} turns).")


def way(w: dict[str, Any]) -> str:
    if w["n"] < 2:
        return "only one move"
    best = w["best"]
    return "nothing to decide" if best[0] - w["worst"] < ALIKE else "one clearly best" if best[0] - best[1] >= CLEAR else "a choice"


# ---------------------------------------------------------------- 4
class Turn:
    """One side's turn as it is weighed: what it played, and what it gained of the chance to win, seen by the other side, who did not know the hand."""

    def __init__(self, m: Match, at: int, seat: int):
        rows, self.m, self.at, self.seat = m["rows"], m, at, seat
        self.row, self.deck = rows[at], m["decks"][seat]
        mine = int(self.row["seat"] == seat)
        self.moves = [e for e in self.row["moves"] if e[0] == mine]
        self.names = frozenset(e[2] for e in self.moves if e[2] and e[3] and e[1] in TRICKS) or frozenset(e[2] for e in self.moves if e[2] and e[1] not in ("attack", "strike", "fight"))
        self.gain: Optional[float] = None
        if m["judged"]:
            self.before = 1 - self.row["eyes"][1 - seat]
            self.after = 1 - rows[at + 1]["eyes"][1 - seat] if at + 1 < len(rows) else points(m, seat)
            self.gain = self.after - self.before

    @property
    def own(self) -> int:
        """Which of its owner's turns it was."""
        return sum(r["seat"] == self.row["seat"] for r in self.m["rows"][:self.at + 1])

    def tricks(self) -> Iterator[tuple[str, ...]]:
        names = sorted(self.names)[:9]
        yield from ((n,) for n in names)
        yield from combinations(names, 2)


def turns_of(game: str, good: Iterable[Match]) -> list[Turn]:
    found = []
    for m in good:
        for at, row in enumerate(m["rows"]):
            mine = Turn(m, at, row["seat"])
            if game == "cats":  # a round is both sides' at once: it is told of whom it helped
                other = Turn(m, at, 1 - row["seat"])
                found += [mine, other]
            else:
                found.append(mine)
    return found


class Trick:
    """One or two cards played in the same turn, over all matches of a deck."""

    def __init__(self) -> None:
        self.matches: dict[int, float] = {}  # which, and what came of them
        self.gains: list[float] = []
        self.ended = 0

    def add(self, t: Turn) -> None:
        self.matches[t.m["n"], t.seat] = points(t.m, t.seat)
        if t.gain is not None:
            self.gains.append(t.gain)
            self.ended += t.at + 1 == len(t.m["rows"]) and t.after == 1 and t.before < 0.5

    @property
    def lifts(self) -> float:
        """What it gains on average, pulled towards nothing while it was seen a few times only."""
        return sum(self.gains) / (len(self.gains) + 8)

    @property
    def greats(self) -> float:
        return mean(g >= GREAT for g in self.gains) if self.gains else 0.0


Tricks = dict[tuple[str, tuple[str, ...]], Trick]


def tricks_of(turns: Iterable[Turn]) -> Tricks:
    tricks: Tricks = defaultdict(Trick)
    for t in turns:
        for names in t.tricks():
            tricks[t.deck, names].add(t)
    return tricks


def ranked(tricks: Tricks, have: Mapping[str, int]) -> list[tuple[float, str, tuple[str, ...], Trick, float]]:
    """Great turns with a trick in one match of its deck, the deck, the trick, and in how many of the deck's matches it comes; the most first."""
    found = []
    for (deck, names), trick in tricks.items():
        often = len(trick.matches) / have[deck]
        if len(trick.gains) >= 12 and trick.lifts >= 0.08:
            found.append((often * trick.greats, deck, names, trick, often))
    return sorted(found, key=lambda r: -r[0])


def stolen(turns: Iterable[Turn]) -> set[int]:
    """The matches somebody won in one turn from under 50."""
    return {t.m["n"] for t in turns if t.gain is not None and t.at + 1 == len(t.m["rows"]) and t.after == 1 and t.before < 0.5}


def great(game: str, good: list[Match]) -> Iterator[str]:
    turns = turns_of(game, good)
    tricks = tricks_of(turns)
    have = Counter(d for m in good for d in m["decks"])
    weighed = [t for t in turns if t.gain is not None]
    yield "## 4. The great turns"
    yield ""
    if not weighed:
        yield "Nothing was judged."
        return
    judged = len({t.m["n"] for t in weighed})
    big = [t for t in weighed if t.gain >= GREAT]
    sudden = len(stolen(weighed))
    yield (f"A great turn gains {100 * GREAT:.0f} points or more of the chance to win, as the other side sees it, who does not know the hand. "
           f"There are {len(big) / judged:.2f} in a match ({len(big)} in {judged}); in {of100([1.0] * sudden + [0.0] * (judged - sudden))} of them somebody won in one turn from under 50.")
    of_deck = Counter(t.deck for t in big)
    weighed_of = Counter(d for m in good if m["judged"] for d in m["decks"])
    yield "- Great turns in a match, by deck: " + ", ".join(f"{d} {of_deck[d] / n:.2f}" for d, n in sorted(weighed_of.items(), key=lambda x: -of_deck[x[0]] / x[1])) + "."
    yield ""
    yield "The tricks behind them: one or two cards played in one turn, those first that bring the most great turns in a hundred matches of their deck."
    yield ""
    yield "| Trick (deck) | comes in, of 100 matches | gains on average | is great | great turns with it, of 100 matches | wins at once from under 50 | matches with it won |"
    yield "|---|---|---|---|---|---|---|"
    told: list[tuple[str, tuple[str, ...]]] = []
    for score, deck, names, trick, often in ranked(tricks, have):
        if any(d == deck and set(names) & set(other) for d, other in told) or len(told) == 10:
            continue  # the same trick in other company
        told.append((deck, names))
        rules = "**" if 100 * score >= OFTEN else ""
        yield (f"| {rules}{' + '.join(names)}{rules} ({deck}) | {100 * often:.0f} | {100 * mean(trick.gains):+.0f} ±{100 * _spread(trick.gains):.0f} ({len(trick.gains)}) | {100 * trick.greats:.0f} "
               f"| {100 * score:.0f} | {100 * trick.ended / len(trick.gains):.0f} | {of100(list(trick.matches.values()))} |")
    yield ""
    yield "The ten greatest, one for each trick:"
    yield ""
    seen: set[tuple[str, tuple[str, ...]]] = set()
    n = 0
    for t in sorted(weighed, key=lambda t: -t.gain):
        key = max(t.tricks(), key=lambda names: tricks[t.deck, names].lifts - 0.03 * (len(names) - 1), default=())
        if (t.deck, key) in seen or n == 10:
            continue
        seen.add((t.deck, key))
        n += 1
        yield f"{n}. {_told(game, t)} {_often(tricks.get((t.deck, key)), key, t.deck, have)}"


def _spread(gains: Sequence[float]) -> float:
    around = mean(gains)
    return 1.96 * (sum((g - around) ** 2 for g in gains) / max(1, len(gains) - 1) / len(gains)) ** 0.5


def _told(game: str, t: Turn) -> str:
    seat, m = t.seat, t.m
    came = {h[0]: t.own - h[1] for h in m["held"][seat] if h[3] == "played" and h[2] == t.own}
    lay = [came[n] for n in t.names if n in came]
    did = []
    if "is" in t.row:
        fields = m.get("shown") or SHOWN[game]  # a file may be older than the list
        half, swap = len(fields), t.row["seat"] != seat
        for side, words in enumerate(("its own", "their")):
            for k, name in enumerate(fields):
                i = k + half * (side ^ swap)
                was, now = t.row["was"][i], t.row["is"][i]
                if was != now:
                    did.append(f"{words} {name.replace('_', ' ')} {was} to {now}")
    labels = [e[4] for e in t.moves if len(e) > 4]
    more = f" and {len(labels) - 9} more" if len(labels) > 9 else ""
    level = {"r": "Regular", "h": "Hard"}[m["kind"][seat]]
    return (f"**{t.deck}** ({level}, against {m['decks'][1 - seat]}, match {m['n']}), its turn {t.own}: {100 * t.before:.0f} to {100 * t.after:.0f}. "
            f"{'; '.join(labels[:9])}{more}. Did: {', '.join(did) or 'nothing one could count'}. "
            f"Took {len(t.names)} cards" + (f" that had lain {min(lay)} to {max(lay)} turns" if lay else "") + ".")


def _often(trick: Optional[Trick], key: tuple[str, ...], deck: str, have: Counter) -> str:
    if trick is None:
        return ""
    return (f"*{' + '.join(key)} in one turn: in {100 * len(trick.matches) / have[deck]:.0f} of 100 matches of the deck; then {100 * mean(trick.gains):+.0f} on average, "
            f"great in {100 * trick.greats:.0f} of 100 ({len(trick.gains)}).*")


# ---------------------------------------------------------------- 5
def lengths(game: str, matches: list[Match]) -> Iterator[str]:
    yield "## 5. Turns without end"
    yield ""
    fine = [m for m in matches if not m.get("error")]
    long = sorted(((sum(e[0] for e in row["moves"]), row, m) for m in fine if m["kind"] != "dd" for row in m["rows"]), key=lambda x: -x[0])
    if long:
        ns = sorted(n for n, *_ in long)
        yield f"- Moves in a turn of our bots: {median(ns):.0f} at the median, {ns[int(len(ns) * .95)]} in the longest of twenty, {ns[-1]} at most ({len(ns)} turns)."
        for n, row, m in long[:3]:
            kinds = Counter(f"{e[1]} {e[2] or ''}".strip() for e in row["moves"] if e[0])
            yield (f"  - {n} moves: {m['decks'][row['seat']]} (match {m['n']}, turn {row['turn']}): " + ", ".join(f"{what} x{k}" if k > 1 else what for what, k in kinds.most_common(8)))
        stuck = [m for m in fine if m["kind"] != "dd" and m["cause"] == "endless"]
        if stuck:
            yield f"- **{len(stuck)} matches of our bots were stopped in a turn of {ENDLESS} moves.**"
    idle = [m for m in fine if m["kind"] == "dd" and m["rows"]]
    if idle:
        rows = [(sum(e[0] for e in row["moves"]), row, m) for m in idle for row in m["rows"]]
        n, row, m = max(rows, key=lambda x: x[0])
        ends = [m for m in idle if m["cause"] == "endless"]
        yield (f"- Players who never end a turn while they can do something else ({len(idle)} matches): {n} moves at most, by {m['decks'][row['seat']]} (match {m['n']}, turn {row['turn']}; "
               f"most often {' '.join(str(x) for x in reversed(row.get('again', [1, 'nothing twice'])[:2]))} times {row.get('again', ['', '', ''])[2] or ''}). "
               + (f"**{len(ends)} of them were stopped at {ENDLESS} moves in one turn.**" if ends else f"None reached {ENDLESS}, where they would have been stopped."))
        for m in ends[:4]:
            row = m["rows"][-1]
            last = Counter(f"{e[1]} {e[2] or ''}".strip() for e in row["moves"][-60:] if e[0])
            yield f"  - {m['decks'][row['seat']]} (match {m['n']}): " + ", ".join(f"{what} x{k}" for what, k in last.most_common(5)) + f"; the very same position came again {row.get('same', 0)} times"
        same = [(row["same"], row, m) for _, row, m in rows if row.get("same") and m["cause"] != "endless"]
        if same:
            k, row, m = max(same, key=lambda x: x[0])
            yield f"- The same position twice in one turn, in {len(same)} of {len(rows)} of their turns: something can be done and undone for nothing (at most {k} times, match {m['n']}, {m['decks'][row['seat']]})."


# ---------------------------------------------------------------- all games
def side_by_side(games: Iterable[tuple[str, str, list[Match]]]) -> Iterator[str]:
    """One line for each game: its id, its name, its matches."""
    heads = ("Game", "matches", "first-timer beats strongest", "best deck", "weakest deck", "pairings surely beyond 60 to 40", "who begins wins", "of 100 cards in hand played",
             "over after turn", "won in one turn from under 50", "great turns a match", "the trick with most great turns, of 100 matches of its deck", "longest turn: bots / those who never stop", "broke")
    yield "| " + " | ".join(heads) + " |"
    yield "|---" * len(heads) + "|"
    for game, name, matches in games:
        if good := sound(matches):
            yield f"| {name} | " + " | ".join(_line(game, good, matches)) + " |"


def _line(game: str, good: list[Match], matches: list[Match]) -> list[str]:
    of: dict[str, list[float]] = defaultdict(list)
    pair: dict[tuple[str, str], list[float]] = defaultdict(list)
    weak: list[float] = []
    for m in good:
        for seat in (0, 1):
            of[m["decks"][seat]].append(points(m, seat))
            pair[m["decks"][seat], m["decks"][1 - seat]].append(points(m, seat))
            if m["kind"][seat] + m["kind"][1 - seat] == "rh":
                weak.append(points(m, seat))
    names = sorted(of, key=lambda d: -mean(of[d]))
    stays = [how for m in good for side in m["held"] for *_, how in side]
    judged, turns = weighable(good), [t for t in turns_of(game, good) if t.gain is not None]
    top = ranked(tricks_of(turns_of(game, good)), Counter(d for m in good for d in m["decks"]))[:1]
    quick = stolen(turns)
    busy, idle = (max((sum(e[0] for e in row["moves"]) for m in some for row in m.get("rows") or ()), default=None) for some in (good, [m for m in matches if m["kind"] == "dd"]))
    return [str(len(good)), _short(weak), *(f"{d} {_short(of[d])}" for d in (names[0], names[-1])), f"{len(uneven(pair))} of {len(pair) // 2}",
            _short([points(m, m["first"]) for m in good if m["first"] is not None]), f"{100 * mean(how == 'played' for how in stays):.0f}" if stays else "-",
            f"{median(sealed(stands(m)) for m in judged):.0f} of {median(len(m['rows']) for m in judged):.0f}" if judged else "-", _short([float(m["n"] in quick) for m in judged]),
            f"{sum(t.gain >= GREAT for t in turns) / len(judged):.1f}" if judged else "-", "".join(f"{' + '.join(trick)} ({deck}) {100 * score:.0f}" for score, deck, trick, *_ in top) or "-",
            f"{busy} / {'-' if idle is None else idle}", str(sum(bool(m.get("error")) for m in matches))]


def _short(scores: Sequence[float]) -> str:
    return of100(scores).split(" (")[0]
