"""An AI from outside at a draft: what it is told with every pack, how it lays out its deck, and what it takes from a deck it
beat. For the matches it moves to the table (``guest.py``) with the same code and comes back after each. It is told
what a person in its place sees, and what each card is worth to our own Hard drafter."""
from __future__ import annotations

from collections import Counter
from typing import Any, Optional, Sequence

from src.ai.draft.drafter import COLOURS, CREATURE, HARD, PAIRS, SPELLS, Drafter, best_deck, lands_for
from src.ai.draft.run import LEAST, NAMES, Drafting, Refused, pair_of, plan_of
from src.cards.cube import BASICS
from src.engine import draft_core as D
from src.engine import draft_run as R
from src.table.guest import NAMELESS, NOTE_LENGTH, Guest, chapters, clean, looked_up

WORDS = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green"}
GAME, PAGE = "draft", "drafting"  # its page of the handbook: src/table/guides/draft/drafting.md


class Chair:
    """The place of ``drafting``'s guest between the matches."""

    def __init__(self, drafting: Drafting, guest: Guest):
        self.drafting, self.guest = drafting, guest
        self.ready = False  # it has asked for its next match

    @property
    def mine(self) -> bool:
        return self.drafting.phase in ("pick", "build", "spoils")

    def worth_thinking(self) -> bool:
        return False  # what our drafter thinks of the cards stands in the report

    # ---------------------------------------------------------------- reading
    def welcome(self, name: str) -> str:
        self.guest.name = clean(name, 40) or NAMELESS
        self.guest.told.clear()
        parts = chapters(GAME, PAGE)
        rest = [h for h in chapters(GAME, "game") if h not in parts]
        return "\n\n".join([
            f"You sit at a Magic draft with {', '.join(NAMES[:-1])} and {NAMES[-1]}, our bots at {self.drafting.run.level.capitalize()}. "
            f"The person watches.", *(f"## {h}\n{text}" for h, text in parts.items()),
            "`handbook` has more: " + "; ".join(rest) + ". It also takes a card's name."])

    def report(self, whole: bool = False) -> str:
        """Where the draft stands and what it is asked for. ``whole`` tells every card's text again."""
        if whole:
            self.guest.told.clear()
        phase = self.drafting.phase
        said = {"pick": self._pack, "build": self._deck, "spoils": self._spoils, "over": self._over}.get(phase, lambda: "Your match is on: call `wait`.")()
        return f"{said}\n\nYour notes: {self.guest.notes}" if self.guest.notes else said

    def _card(self, name: str, rate: str) -> str:
        c = D.CARDS[name]
        size = f" {c.p}/{c.t}" if c.creature or "Vehicle" in c.subs else ""
        new = name not in self.guest.told
        self.guest.told.add(name)
        return f"{rate}  {name} {c.printed_cost} {c.type_line}{size}" + (f": {' '.join(c.text.split())}" if new and c.text else "")

    def _pack(self) -> str:
        drafting, pod = self.drafting, self.drafting.pod
        likes = eyes(drafting).liking(pod.pack, pod.part)
        ranked = sorted(pod.pack, key=lambda n: (-likes[n], n))
        take, held = min(pod.take, len(pod.pack)), drafting.pool
        said = [f"Pack {pod.round + 1} of {R.PACKS}, pick {pod.number + 1} of {-(-pod.size // pod.take)}. You have {len(held)} cards."]
        if held:
            said.append(by_colour(held))
        if plan := plan_of(held):
            said.append(f"Most of it is {plan['colours']}, {plan['name']}: {plan['line']}")
        if around := [f"{one['name']} {one['colours']}" for one in drafting.around() if one["colours"]]:
            said.append("The others seem to be in: " + ", ".join(around) + ".")
        if gone := drafting.gone():
            said.append("Taken from this pack since you held it: " + ", ".join(sorted(gone)) + ".")
        said.append("The pack. The first number is what the card is worth to your deck as it stands, the second how good it is by itself "
                    "(2.7 is a card one is content to play, 5 the best there are):")
        said += [self._card(n, f"{likes[n]:.1f} {HARD.worth[n]:.1f}") for n in ranked]
        said.append(f"YOUR PICK: take {take}. `play` with their names, for instance {named(ranked[:take])}, the two our own drafter would take."
                    if take > 1 else f"YOUR PICK: take 1. `play` with its name: {named(ranked[:1])}.")
        return "\n".join(said)

    def _deck(self) -> str:
        drafting = self.drafting
        run, deck = drafting.run, drafting.run.deck
        foe = NAMES[drafting.next_foe() - 1]
        said = [self._record(), f"Your deck for the match against {foe}: {laid(deck)}"]
        out = Counter(drafting.cards_of(0)) - Counter(deck["spells"])
        said.append("Not in it: " + (", ".join(f"{n} {HARD.worth[n]:.1f}" for n in sorted(out.elements(), key=lambda n: -HARD.worth[n])) or "nothing") + ".")
        if prize := drafting.prize(0):
            said.append(f"{prize} starts in your hand, beside the seven.")
        if swap := drafting.swap():
            said.append(f"{swap['in']} would do more in it than {swap['out']}: \"out:{swap['out']}\", \"in:{swap['in']}\".")
        said.append(f"YOUR DECK: `play` [\"begin\"] deals the match with it. Before that you may change it: \"in:<card>\", \"out:<card>\", "
                    f"\"pair:WU\" (our best {LEAST} in these colours), \"lands:W9 U8\". Lands follow the spells by themselves unless you set them.")
        if not run.matches:
            ranked = sorted(((best_deck(drafting.cards_of(0), two)[2], two) for two in PAIRS), reverse=True)[:3]
            said.append("Our best deck by colours, by the sum of its cards: " + ", ".join(f"{two} {worth:.0f}" for worth, two in ranked) + ".")
        return "\n".join(x for x in said if x)

    def _spoils(self) -> str:
        cards = sorted(set(self.drafting.beaten()), key=lambda n: -HARD.at_once(n))
        mine = pair_of(self.drafting.run.deck)
        fits = [n for n in cards if set(COLOURS[n]) <= set(mine)]
        said = [self._record(), "You won: take one card of the deck you beat, a copy. It starts in your hand in the next match, beside the seven, "
                "and must be of your colours to be cast. By what it is worth in a first hand:"]
        said += [self._card(n, f"{HARD.at_once(n):.1f}{'' if n in fits else ' not your colours'}") for n in [*fits, *(n for n in cards if n not in fits)][:12]]
        said.append(f"YOUR CARD: `play` with its name: {named(fits[:1])}." if fits else
                    "YOUR CARD: none of them is of your colours. `play` [\"none\"], or a name.")
        return "\n".join(x for x in said if x)

    def _over(self) -> str:
        return f"{self._record()}\nThe draft is over."

    def _record(self) -> str:
        """The table, once a match has been played."""
        if not self.drafting.run.matches:
            return ""
        return "The table: " + ", ".join(f"{row['name']} {row['won']}-{row['lost']}" for row in self.drafting.table()) + "."

    def handbook(self, part: str = "") -> str:
        """A part of the draft's handbook by its heading, or a card by its name."""
        cards = {n: f"{c.printed_cost} {c.type_line}. {c.text or 'It has no text.'} Worth {HARD.worth[n]:.1f} by itself."
                 for n in HARD.worth for c in (D.CARDS[n],)}
        return looked_up({**chapters(GAME, PAGE), **chapters(GAME, "game")}, cards, part)

    # ---------------------------------------------------------------- doing
    def make(self, moves: Sequence[str]) -> tuple[list[str], Optional[str]]:
        """Do what the moves say, in order: what was done, and why it stopped short, if it did."""
        said = [m for m in (str(x).strip() for x in moves) if m][:60]
        try:
            if self.drafting.phase == "pick":
                return self._take(said)
            done: list[str] = []
            if self.drafting.phase == "spoils" and said:
                done, said = self._keep(said[0]), said[1:]
            return self._lay_out(done, said)
        except Refused as why:
            return [], str(why)

    def _take(self, said: list[str]) -> tuple[list[str], Optional[str]]:
        pack, take = self.drafting.pod.pack, min(self.drafting.pod.take, len(self.drafting.pod.pack))
        names: list[str] = []
        for word in said:
            name = found(word, [n for n in pack if n not in names])
            if name is None:
                return [], f"\"{clean(word, 60)}\" is not in this pack"
            names.append(name)
        if len(names) != take:
            return [], f"name {take} of this pack in one call"
        self.drafting.pick(names)
        return [f"take {n}" for n in names], None

    def _keep(self, word: str) -> list[str]:
        if word.strip("[]\"'` ").lower() in ("none", "nothing"):
            self.drafting.take(None)
            return ["take no card"]
        name = found(word, self.drafting.beaten())
        if name is None:
            raise Refused(f"\"{clean(word, 60)}\" was not in that deck")
        self.drafting.take(name)
        return [f"take {name}"]

    def _lay_out(self, done: list[str], said: list[str]) -> tuple[list[str], Optional[str]]:
        """The changes to the deck, all of them or, at the first that cannot be, those before it."""
        drafting, stop = self.drafting, None
        deck = drafting.run.deck
        spells, lands, set_by_hand = list(deck["spells"]), dict(deck["lands"]), False
        for word in said:
            what, _, of = word.strip("[]\"'` ").partition(":")
            what, of = what.strip().lower(), of.strip()
            if what == "begin":
                self.ready = True
                break
            if what == "pair" and "".join(sorted(of.upper(), key=D.COLORS.find)) in PAIRS:
                spells, lands, _ = best_deck(drafting.cards_of(0), "".join(sorted(of.upper(), key=D.COLORS.find)))
            elif what == "lands" and (counts := land_counts(of)):
                lands, set_by_hand = counts, True
            elif what in ("in", "out"):
                rest = list((Counter(drafting.cards_of(0)) - Counter(spells)).elements())
                name = found(of, rest if what == "in" else spells)
                if name is None:
                    stop = f"\"{clean(of, 60)}\" is not {'among your other cards' if what == 'in' else 'in the deck'}"
                    break
                spells = [*spells, name] if what == "in" else [n for k, n in enumerate(spells) if k != spells.index(name)]
            else:
                stop = f"\"{clean(word, 60)}\" says nothing I know: begin, in:<card>, out:<card>, pair:WU or lands:W9 U8"
                break
            done.append(word)
        if spells != deck["spells"] and not set_by_hand:
            two = pair_of({"lands": lands}) or "".join(sorted({c for n in spells for c in COLOURS[n]}, key=D.COLORS.find))[:2]
            lands = lands_for(spells, two)
        if len(spells) + sum(lands.values()) < LEAST:
            self.ready, stop = False, f"a deck has at least {LEAST} cards, and this one {len(spells) + sum(lands.values())}"
        else:
            drafting.build(spells, lands)
        return [*done, *(["begin"] if self.ready else [])], stop

    def attempt(self, moves: Sequence[str]) -> str:
        """What the deck would look like with these cards of the pack."""
        if self.drafting.phase != "pick":
            return "`play` your changes: the deck is only dealt when you say \"begin\"."
        names = [n for word in moves[:60] if (n := found(str(word), self.drafting.pod.pack))]
        spells, lands, worth = best_deck([*self.drafting.pool, *names])
        return f"With {', '.join(names) or 'none of them'} the best deck so far: {laid({'spells': spells, 'lands': lands})}"

    def note(self, text: str) -> None:
        self.guest.notes = clean(text, NOTE_LENGTH)

    def say(self, text: str) -> None:
        if text := clean(text, 160):
            self.guest.said = {"at": len(self.drafting.run.picks) + len(self.drafting.run.matches), "text": text}


def eyes(drafting: Drafting) -> Drafter:
    """Our Hard drafter as it would be with the person's cards: it has seen what the person has seen."""
    me, pod = Drafter(0, 0.0), drafting.pod
    a_round = -(-pod.size // pod.take)
    for n, (pack, names) in enumerate(zip(drafting.packs, drafting.run.picks)):
        me.choose(pack, 0, n / (R.PACKS * a_round), n % a_round)
        for name in names:
            me.take(name)
    return me


def found(word: str, names: Sequence[str]) -> Optional[str]:
    """The card meant, by its name or by a part of it that fits only one."""
    want = word.strip("[]\"'` ").lower().removeprefix("take:").removeprefix("take ").strip()
    if same := next((n for n in names if n.lower() == want), None):
        return same
    near = sorted({n for n in names if want and want in n.lower()})
    return near[0] if len(near) == 1 else None


def land_counts(words: str) -> dict[str, int]:
    """"W9 U8" as numbers; nothing when it says something else."""
    out: dict[str, int] = {}
    for word in words.replace(",", " ").split():
        colour, n = word[:1].upper(), word[1:].strip("=: ")
        if colour not in BASICS or len(n) > 2 or not n.isdecimal() or int(n) > 40:
            return {}
        out[colour] = int(n)
    return out


def named(names: Sequence[str]) -> str:
    return "[" + ", ".join(f"\"{n}\"" for n in names) + "]"


def by_colour(names: Sequence[str]) -> str:
    """A pile in a few words: colour by colour, the cheap ones first."""
    piles: dict[str, list[str]] = {}
    for n in sorted(names, key=lambda n: (D.CARDS[n].mv, n)):
        own = COLOURS[n]
        piles.setdefault(WORDS[own] if len(own) == 1 else "/".join(own) if own else "no colour", []).append(f"{n} ({D.CARDS[n].mv})")
    return "; ".join(f"{colour}: {', '.join(cards)}" for colour, cards in piles.items()) + "."


def laid(deck: dict[str, Any]) -> str:
    """A deck in a few lines, by what its cards cost."""
    spells = deck["spells"]
    curve: dict[int, list[str]] = {}
    for n in sorted(spells):
        curve.setdefault(min(6, D.CARDS[n].mv), []).append(f"{n} {HARD.worth[n]:.1f}")
    lands = ", ".join(f"{n} {BASICS[c]}" for c, n in deck["lands"].items() if n)
    short = f" ({SPELLS} is the usual number)" if len(spells) != SPELLS else ""
    return "\n".join([f"{len(spells)} spells{short}, {sum(n in CREATURE for n in spells)} of them creatures, and {lands or 'no lands'}.",
                      *(f"  {'6 or more' if mv == 6 else mv} mana: {', '.join(cards)}" for mv, cards in sorted(curve.items()))])
