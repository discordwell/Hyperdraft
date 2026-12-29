"""Pokémon on the table: the real, printed cards."""
from __future__ import annotations

import random
from collections import Counter
from typing import Any, NamedTuple, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action, Decision
from src.ai.pokemon import registry
from src.ai.pokemon.port import HAND, PORT, SEATS, counters_put, face_down
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.think import run_on
from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import ANSWERS, FACES, FIVES, LINES
from src.cards.pokemon.printed.effects import brain_gives
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Attack, Card, Game, Mon
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.telling import value

TYPES = C.TYPE_NAMES
KINDS = {"pokemon": "Pokémon", "item": "Item", "supporter": "Supporter", "stadium": "Stadium", "tool": "Tool",
         "energy": "Energy"}
STAGES = ("Basic", "Stage 1", "Stage 2")
CARDS_MOVED = {"find", "recover", "discard", "draw", "prize", "mulligan"}
TOLD = {"flip", "damage", "counters", "poison", "burn", "recoil", "heal", "status", "shrug", "well", "ko", "nothing"}
MARKS = {"rest": "Can't attack", "held": "Can't retreat", "dearer": "Attacks and retreat cost 1 more"}


def picture(card: Card) -> str:
    return f"pokemon/{card.art}"


class Reach(NamedTuple):
    """What an attack does to one Pokémon of theirs as things stand."""
    sure: int  # damage, whatever is chosen and however a coin falls
    most: int  # damage, to whom it does the most
    front: int  # damage, at most, to the Active
    counters: int  # and in damage counters, to the Active


def asks_on(g: Game, m: Mon, a: Attack) -> bool:
    """Whether this attack is being made and asks for more, with a part of its damage paid for already."""
    q = g.asked
    return q is not None and q.comes_to is not None and q.source == a.name and m is g.seats[q.seat].active


def reach(g: Game, me: int, m: Mon, a: Attack) -> Reach:
    foe = g.seats[1 - me]
    if asks_on(g, m, a):  # "up to 180" stood on the card while one Energy of four was thrown, and 240 could come (2026-12-24)
        now, most = g.asked.comes_to
        return Reach(now, most, most, 0)
    if a.name == "Genome Hacking":  # one of theirs, chosen
        own = [reach(g, me, m, x) for x in g.face(foe.active).attacks if x.name != a.name]
        return Reach(0, *(max((x[i] for x in own), default=0) for i in (1, 2, 3)))
    if a.most is None:
        return Reach(sure := g.forecast(me, m, a), sure, sure, 10 * a.counters)
    amount = a.most(g, me, m)
    front = g.dealt(me, m, foe.active, amount)
    most = max(g.dealt(me, m, to, amount) for to in foe.mons()) if a.anywhere else front
    return Reach(g.forecast(me, m, a) if a.flips else 0, most, front, 10 * a.counters)


def nothing(g: Game, me: int, m: Mon, a: Attack, target: Mon) -> Optional[str]:
    """Why an attack that is made to do damage does none now."""
    if not (a.damage or a.amount or a.most) or any(reach(g, me, m, a)):
        return None
    if (a.most(g, me, m) if a.most is not None else g.base(me, m, a)) <= 0:
        return "there is nothing to count yet"
    if g.has(target, "Safeguard") and "ex" in g.face(m).tags:
        return "Safeguard lets no damage from a Pokémon ex through"
    return f"{g.face(target).name} resists all of it"


def made_of(g: Game, me: int, m: Mon, target: Mon, base: int) -> dict[str, Any]:
    """How the damage to the other Active came to be: what the attack does by itself, what is added, and Weakness and Resistance.
    What a Tool adds is asked of the rules, with it and without."""
    bare, to = m.copied(), g.face(target)
    bare.tool = None
    double, much = g.face(m).type == g.weakness(1 - me, to), 1000  # so much that nothing of it is lost to Resistance
    adds = (g.dealt(me, m, target, much) - g.dealt(me, bare, target, much)) // (C.WEAKNESS if double else 1)
    boost = g.seats[me].boost if "ex" in to.tags else 0
    supporter = next((name for c in reversed(g.seats[me].discard) if (name := g.cards[c].name) in ("Black Belt's Training", "Kieran")), "")
    return {"from": base, "adds": [{"name": name, "n": n} for name, n in ((g.tool(m), adds), (supporter, boost)) if n],
            "doubled": double, "resisted": C.RESISTANCE if to.resist and to.resist == g.face(m).type else 0}


def silencer(g: Game, m: Mon) -> Optional[str]:
    """Who takes its Ability away."""
    fronts = [s.active for s in g.seats if s.active is not None and s.active is not m]
    return next((g.face(x).name for x in fronts if g.has(x, "Initialization") or g.has(x, "Midnight Fluttering")), None)


def theirs_to_spread(g: Game, me: int) -> bool:
    """Whether the other side is putting damage counters down one by one: they are seen to fall together."""
    return g.asked is not None and g.asked.kind == "counter" and g.asked.seat != me


def idle(tool: str, holder: Card) -> Optional[str]:
    """Why this Tool does nothing for whoever holds it."""
    if tool == "Sparkling Crystal" and "tera" not in holder.tags:
        return f"{holder.name} is not a Tera Pokémon"
    return f"{holder.name} is not a Basic Pokémon" if tool == "Bravery Charm" and holder.stage else None


def down(g: Game) -> list[str]:
    """Who has no HP left while a question is still open that no longer touches them: they are Knocked Out whatever is answered. The
    rules take them away after the last answer, but there is no need to wait for that to see them fall."""
    if g.asked is None:
        return []
    touched = {*g.asked.options, *(g.asked.data[1] if g.asked.kind == "counter" else ())}
    return [m.id for s in g.seats for m in s.mons() if g.left(m) == 0 and touched.isdisjoint((m.id, *m.energy))]


def must_all_go(a: C.Ask) -> bool:
    """Whether several are still to be named and there are no more than that: Ultra Ball with two other cards in the hand."""
    got, pool, low = a.data[:3]
    return len(pool) <= low - len(got)


def lays_down(g: Game, answer: C.Move) -> bool:
    """Whether it puts a Pokémon on the Bench. That is asked with one kind left too: its Prize cards lie there from then on."""
    after = g.copied()
    after.quiet = True
    C.make(after, answer)
    return len(after.seats[g.asked.seat].bench) > len(g.seats[g.asked.seat].bench)


def all_the_same(g: Game, a: C.Ask, answers: list[C.Move]) -> bool:
    """Whether the same comes of whoever is chosen here and in what is asked after it by the same card or attack."""
    first: Optional[set] = None
    for answer in answers:
        after = g.copied()
        after.quiet = True
        C.make(after, answer)
        ends = come_to(after, a)
        if ends is None or first is not None and ends != first:
            return False
        first = ends
    return True


def come_to(g: Game, a: C.Ask) -> Optional[set]:
    """Every table the rest of these questions can end in; None where that is more than a few."""
    b = g.asked
    if b is None or (b.seat, b.source) != (a.seat, a.source):
        return {(as_it_lies(g), b and (b.seat, b.kind, b.source))}
    if len(b.options) > C.BENCH or b.kind not in ("target", "attach"):
        return None
    ends: set = set()
    for answer in C.moves(g):
        if b.idle and answer[0] == "stop":
            continue
        after = g.copied()
        after.quiet = True
        C.make(after, answer)
        if (more := come_to(after, a)) is None:
            return None
        ends |= more
    return ends


def as_it_lies(g: Game) -> tuple:
    """The table by the names of the cards: what is the same here is the same to whoever sits at it."""
    def names(cards: Any) -> tuple[str, ...]:
        return tuple(sorted(g.cards[c].name for c in cards))

    def mon(m: Mon) -> tuple:
        return (tuple(g.cards[c].name for c in m.cards), names(m.energy), m.tool and g.cards[m.tool].name, m.damage, m.status, m.marks,
                m.para, m.came, m.grew, m.used)

    return (g.turn, g.phase, g.over, g.stadium, *((
        s.active and mon(s.active), tuple(sorted(map(mon, s.bench), key=repr)), names(s.hand), names(s.deck), names(s.discard),
        len(s.prizes)) for s in g.seats))


def gives(g: Game, me: int) -> dict[str, int]:
    """Who may give Adrena-Brain damage counters, and how many at most; of several that are the same the one the rules take."""
    each = brain_gives(g, me)
    return dict([next(iter(each.items()))]) if len(each) > 1 and g.alike(tuple(each)) else each


def to_attach(g: Game, a: C.Ask) -> list[str]:
    """The Energy cards out of the deck that this question puts on Pokémon, one each time it is asked."""
    if a.source == "Infernal Reign":  # as they are found, and not as they lie in the deck
        return sorted(c for c in g.seats[a.seat].deck if g.cards[c].name == "Fire Energy")[:a.data[0]]
    if a.source == "Electric Generator":
        return list(a.data[0])
    return [a.data[0]] if a.source == "Crispin" else []


def pile_of(g: Game, a: C.Ask) -> str:
    """Where the cards lie that a question is about. The rules ask for cards that are all alike by their number, in words."""
    if a.then is not C._so_many:
        return a.where
    s, first = g.seats[a.seat], a.data[0][0]
    return next((name for name, pile in (("deck", s.deck), ("discard", s.discard), ("hand", s.hand)) if first in pile), "energy")


def laid(g: Game, a: C.Ask) -> Optional[dict[str, Any]]:
    """A question that comes again until several things are named, which a page may gather first and then answer in one go.

    ``many`` are due. Damage counters of ``each`` and an ``energy`` are laid down, any number on one Pokémon; ``put`` is where the
    counters of this attack lie. Else ``of`` lists what can be taken, by the option that stands for it: cards alike are one option,
    and the next of them is asked for once the first is taken. At least ``least`` must be. ``harm`` is what an attack does to their
    Active when so many are taken, ``hits`` what it does to each it can be aimed at. ``counted``: the rules ask how many, and one
    answer takes them all. ``cards`` are the Energy cards that are laid down."""
    if a.kind == "counter":
        return {"many": a.data[0], "each": 10, "put": dict(Counter(a.data[1]))}
    if a.kind == "attach" and (cards := to_attach(g, a)):
        return {"many": min(a.data[1], len(cards)) if a.source == "Electric Generator" else len(cards), "energy": TYPES[g.cards[cards[0]].type], "cards": cards}
    if a.then is C._so_many:
        high, low = int(a.options[0]), int(a.options[-1])
        return {"many": high, "least": low, "of": {a.data[0][0]: list(a.data[0][:high])}, "got": 0, "does": a.label, "counted": True}
    many = least = 0
    if a.then is C._pick_more:
        got, pool, low, high = a.data[:4]
        if high < 2:
            return None
        many, least = high - len(got), max(0, low - len(got))
        of = {o: [c for c in pool if g.cards[c].name == g.cards[o].name][:many] for o in a.options}  # no more than can be taken
        return {"many": many, "least": least, "of": of, "got": len(got), "does": a.label}
    me, front = a.seat, g.seats[a.seat].active
    if a.source == "Hail Blade":
        of = {o: [e for e in next(m for m in g.seats[me].mons() if o in m.energy).energy if g.cards[e].type == "W"] for o in a.options}
        many, target = sum(map(len, of.values())), g.seats[1 - me].active
        return {"many": many, "least": 0, "of": of, "got": a.data[0], "harm": [g.dealt(me, front, target, 60 * (a.data[0] + n)) for n in range(many + 1)]}
    if a.source == "Moonlight Shuriken" and a.kind == "target":
        many = 1 if a.data[0] else min(2, len(a.options))
        return {"many": many, "least": many, "of": {o: [o] for o in a.options}, "got": int(a.data[0] is not None),
                "hits": {o: g.dealt(me, front, g.mon(o), 90) for o in a.options}}
    return None


# Abilities that cost nothing and only bring something out of the deck: what there is to choose is asked next.
FINDS = frozenset({"Recon Directive", "Quick Search", "Boom Boom Groove", "Shivery Chill", "Tandem Unit"})


def only_asks(g: Game, me: int, i: int) -> bool:
    """Whether this attack begins with a question and nothing has happened before that is answered: taking it up is no blow yet."""
    if g.asked is not None or g.mover != me or g.phase != "main" or C.why_attack(g, me, i) is not None:
        return False
    after = g.copied()
    after.quiet = True
    C.make(after, ("attack", str(i)))
    return (not after.shown >> me & 1 and after.asked is not None and after.asked.seat == me and Pokemon.only(after) is None
            and as_it_lies(after)[2:] == as_it_lies(g)[2:])


def _power(before: Game, after: Game, action: Action) -> Optional[dict[str, Any]]:
    """The Ability that this step uses, or the attack that touches nobody of the other side, as a ``strike`` that does no harm."""
    begun = next((b for b in after.beats if b["do"] == "attack"), None)
    if begun is not None and (m := before.mon(begun["on"])) and any(a.name == begun["name"] and not a.harms for a in before.attacks(m)):
        at = [before.stadium[0]] if begun["name"] == "Blazing Destruction" and before.stadium else []
        return {"kind": "strike", "by": m.id, "name": begun["name"], "at": at, "n": 0}
    begun = next((b for b in after.beats if b["do"] == "ability"), None)
    if begun is not None:
        at = [begun["at"]] if begun["at"] and begun["name"] != "Adrena-Brain" else []  # the counters go over at its last answer
        return {"kind": "strike", "by": begun["on"], "name": begun["name"], "at": at, "n": 0}
    if action.kind == "evolve" and after.asked is not None and after.asked.source == "Infernal Reign":
        return {"kind": "strike", "by": action.targets[0], "name": "Infernal Reign", "at": [], "n": 0}
    return None


def _used(before: Game, after: Game, action: Action) -> Optional[tuple[str, str]]:
    """The Pokémon whose attack or Ability this step is, or is the last answer to, and that one's name."""
    begun = next((b for b in after.beats if b["do"] in ("attack", "ability")), None)
    if begun is not None:
        if begun["name"] == "Genome Hacking":  # there was only one to take
            theirs = before.face(before.seats[1 - before.mover].active).attacks
            return begun["on"], next((a.name for a in theirs if a.name != "Genome Hacking"), "")
        return begun["on"], begun["name"]
    if (a := before.asked) is None:
        return None
    if before.phase == "attack":
        name = action.label.removeprefix("Use ") if a.source == "Genome Hacking" else a.source
        return before.seats[a.seat].active.id, name
    return next(((m.id, a.source) for m in before.seats[a.seat].mons() if (own := before.ability(m)) and own.name == a.source), None)


def printed(card: Card) -> dict[str, Any]:
    """What the card itself says."""
    face: dict[str, Any] = {"name": card.name, "kind": KINDS[card.kind], "text": card.text, "art": picture(card),
                            "artist": card.artist}
    if card.type:
        face["type"] = TYPES[card.type]
    if "ace" in card.tags:
        face["ace_spec"] = True
    if card.kind == C.POKEMON:
        face |= {"hp": card.hp, "stage": STAGES[card.stage], "evolves_from": card.evolves_from or None,
                 "weakness": TYPES.get(card.weak), "resistance": TYPES.get(card.resist), "retreat": card.retreat,
                 "prizes": card.prizes, "tera": "tera" in card.tags}
        if card.ability is not None:
            face["ability"] = {"name": card.ability.name, "text": card.ability.text}
    if card.attacks:
        face["attacks"] = [{"name": a.name, "cost": [TYPES[c] for c in a.cost], "text": a.text,
                            "damage": f"{a.damage or ''}{a.sign}"} for a in card.attacks]
    return face


class Pokemon(TableGame):
    id, name, port, hand = "pokemon", "Pokémon", PORT, HAND
    looks = 8  # three coins fall alike one time in four, and a preview would call it sure
    tells = True
    makes = False
    passing = {"Game.beats": [], "Game.own": None, "Mon.own": None, "Mon.memo": None}

    def decks(self) -> list[Deck]:
        return [Deck(key, key, LINES[key], art=picture(CARDS[FACES[key]]), makes=tuple(picture(CARDS[c]) for c in FIVES[key]), answers=ANSWERS[key]) for key in LINES]

    def first_match(self) -> tuple[str, str]:
        return "Miraidon", "Dragapult"  # against Gardevoir 19 of 40 first matches were won, against it 26 (2026-12-24)

    def printed(self) -> dict[str, Any]:
        return CARDS

    def turn_name(self, board: dict[str, Any]) -> str:
        return f"Turn {(board['turn'] + 1) // 2}"  # the rules count both sides' turns

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def heard(self, game: Game, action: Action) -> str:
        a = game.asked
        if a is not None and a.kind == "counter" and action.kind == "pick":
            return counters_put(game, a.seat, action.id.split("|")[1])
        if a is None or not a.secret or action.id == "stop":
            return action.label
        return "Puts a Pokémon face down" if game.phase == "setup" else f"{a.source}: takes a card"

    def library(self, game: Game, seat: str) -> list[str]:
        return [game.cards[c].name for c in game.seats[SEATS.index(seat)].deck]

    @staticmethod
    def only(g: Game) -> Optional[tuple[str, ...]]:
        """The answer to a question that has only one, and so is nobody's to give: the last cards when all of them must go, the only
        kind there is of what one card is looked for, whoever it is where the same comes of each. The rules ask all the same: a bot
        answers for itself, and the other side must not learn before the first turn what is held."""
        a = g.asked
        if a is None:
            return None
        answers = C.moves(g)
        if g.phase == "setup":
            return None  # who had one Basic found it in front and the match begun (2026-12-28): you lay it down, can take it back, and "Ready" begins the match
        if len(answers) == 1 or a.then is C._pick_more and must_all_go(a):
            return answers[0]
        if a.idle and len(a.options) == 1:
            return None if lays_down(g, answers[0]) else answers[0]
        whom = a.kind in ("target", "attach") and (a.idle or a.stop is None)
        return answers[0] if whom and all_the_same(g, a, answers[:len(answers) - (a.stop is not None)]) else None

    def forced(self, game: Game, decision: Decision, moves: list[Action]) -> Optional[Action]:
        only = self.only(game)
        return None if only is None else next(m for m in moves if m.id == "|".join(only))

    def quiet(self, action: Action) -> bool:
        """One of several still being picked, or a card nobody is shown: what they are picked for is the news."""
        return action.kind == "part"

    def beats(self, before: Game, after: Game, action: Action, seat: str) -> list[dict[str, Any]]:
        """What the board after the move does not show by itself: coins, blows, Knock Outs, Prize cards, and the cards
        the other side shows or throws away. Cards moved together are one beat; ``on`` and ``by`` are Pokémon in play."""
        me, out, fell = SEATS.index(seat), [], down(before)
        spread = before.asked if theirs_to_spread(before, me) else None
        drawn = [b for b in after.beats if b["do"] == "draw"]
        no_basic = [b for b in after.beats if b["do"] == "mulligan" and len(drawn) > 2 and b["seat"] != drawn[2]["seat"]]  # and past both first hands a card for each
        if spread is not None and action.kind == "pick":
            for mid, n in Counter((*spread.data[1], last := action.id.split("|")[1])).items():
                left = before.left(before.mon(mid)) - (10 if mid == last else 0)
                out.append({"kind": "counters", "on": mid, "n": 10 * n, "left": max(0, left)})
        for b in after.beats:
            what = b["do"]
            if what == "turn":
                break  # the draw that begins a turn
            if spread is not None and what == "counters":
                continue  # told together, with the last of them
            if what == "ko" and b["on"] in fell:
                continue  # seen when its last HP went
            beat = {"kind": what, **{k: v for k, v in b.items() if k not in ("do", "seat", "cards", "private")}}
            if "seat" in b:
                beat["seat"] = "you" if b["seat"] == me else "foe"
            if what == "nothing" and "sought" in b and beat["seat"] == "foe":
                continue  # what their deck lacks is theirs to know
            if what == "counters" and out and all(out[-1].get(k) == beat.get(k) for k in ("kind", "on", "by")):
                out[-1] |= {"n": out[-1]["n"] + beat["n"], "left": beat["left"]}  # laid one by one, and all on the only one there is
                continue
            if what == "damage":
                beat["type"] = TYPES[self._face(before, after, b["by"]).type]
            elif what == "look":
                if beat.get("seat") != "you" or after.asked is not None and after.asked.look and self.only(after) is None:
                    continue  # they lie before you while you choose
                beat["arts"] = [picture(after.cards[c]) for c in b["private"]]
                beat["missed"] = after.asked is None and not any(x["do"] in ("find", "attach", "draw") for x in after.beats)
            elif what in CARDS_MOVED:
                shown = b.get("private") if beat["seat"] == "you" else None
                shown = shown or b.get("cards")
                if what == "find" and beat["seat"] == "you" and action.id == "|".join(self.only(before) or ()):  # nobody was asked: a Tool came with Arven's Item, and nothing said where from (2026-12-28)
                    out.append({**beat, "kind": "look", "sought": before.asked.prompt, "arts": [picture(after.cards[c]) for c in shown or ()]})
                    continue
                if beat["seat"] == "you" and what in ("find", "recover", "discard", "draw"):
                    continue  # one's own hand shows it
                beat |= {"n": b.get("n", len(shown or ())), "arts": [picture(after.cards[c]) for c in shown or ()],
                         "names": [after.cards[c].name for c in shown or ()]}
                if before.asked is not None and before.asked.source and what != "draw":
                    beat["asked_by"] = before.asked.source  # the card or Ability it is thrown away for, or taken with
                if no_basic and b is no_basic[-1]:
                    beat["more"] = drawn[2]["n"]
                if out and out[-1]["kind"] == what and out[-1]["seat"] == beat["seat"] and what != "mulligan":
                    last = out[-1]
                    out[-1] = {**last, **{k: last[k] + beat[k] for k in ("n", "arts", "names")}}
                    continue
            elif what not in TOLD:
                continue
            out.append(beat)
        out += [{"kind": "ko", "on": mid, "seat": "you" if after.owner(mid) == me else "foe"} for mid in down(after) if mid not in fell]
        return self._with_strike(before, after, action, out)

    def _with_strike(self, before: Game, after: Game, action: Action, beats: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """The attack or Ability that does the harm is seen before the harm is: ``strike`` names it, who uses it and whom
        it hits. Your own counters, put down one by one, carry who puts them instead: nobody waits for each."""
        first = next((i for i, b in enumerate(beats) if b["kind"] in ("damage", "counters")), None)
        if (used := _power(before, after, action)) is not None and (first is None or used["name"] == "Psychic Embrace"):
            return [{**used, "type": TYPES[self._face(before, after, used["by"]).type]}, *beats]
        if first is None or (used := _used(before, after, action)) is None:
            return beats
        by, name = used
        if before.asked is not None and before.asked.kind == "counter" and beats[first]["kind"] == "counters" and len(beats) == 1:
            return [{**beats[0], "by": by}]
        hits = [b for b in beats[first:] if b["kind"] in ("damage", "counters")]
        strike = {"kind": "strike", "by": by, "name": name, "type": TYPES[self._face(before, after, by).type],
                  "at": list(dict.fromkeys(b["on"] for b in hits)), "n": sum(b["n"] for b in hits), "weak": bool(hits[0].get("weak"))}
        return [*beats[:first], strike, *beats[first:]]

    @staticmethod
    def _face(before: Game, after: Game, mid: str) -> Card:
        g = after if after.mon(mid) is not None else before
        return g.face(g.mon(mid))

    def foresee(self, game: Game, action: Action, seat: str) -> tuple[Result, bool]:
        s = game.seats[SEATS.index(seat)]
        looked, (result, sure) = s.looked, super().foresee(game, action, seat)
        s.looked = looked  # nobody has looked through a deck by asking what a search would do, and so knows no Prize card by it
        return result, sure

    def board(self, game: Game, seat: str) -> dict[str, Any]:
        g, me = game, SEATS.index(seat)
        who = {me: "you", 1 - me: "foe"}
        cards: dict[str, Any] = {}

        def shown(cid: str, **more: Any) -> str:
            cards.setdefault(cid, {**printed(g.cards[cid]), **more})
            return cid

        def side(i: int) -> dict[str, Any]:
            s, own = g.seats[i], i == me
            hidden = not own and face_down(g, i)
            known = s.hand if own else [c for c in s.hand if c in s.seen]
            first: dict[str, str] = {}
            for c in s.hand if own else ():
                first.setdefault(g.cards[c].name, c)
            to_move = g.mover == i and g.phase != "setup" and not g.over
            return {
                "id": SEATS[i], "deck": len(s.deck), "hand_size": len(s.hand), "prizes_left": len(s.prizes),
                "prizes_taken": C.PRIZES - len(s.prizes) if g.turn else 0,
                "hand": [shown(c, same_as=first.get(g.cards[c].name, c)) for c in known],
                "discard": [shown(c) for c in s.discard],
                "active": self._mon(g, me, s.active, cards) if s.active is not None and not hidden else None,
                "bench": [] if hidden else [self._mon(g, me, m, cards) for m in s.bench],
                "face_down": len(s.mons()) if hidden else 0, "bench_room": g.room(i),
                "energy_attached_this_turn": s.attached if to_move else False,
                "supporter_played_this_turn": s.supporter if to_move else False,
                "stadium_played_this_turn": s.stadium if to_move else False,
                "no_stadium_on_its_turn": s.barred >= g.turn > 0,
                "retreated_this_turn": s.retreated if to_move else False,
                "extra_damage_to_ex_this_turn": s.boost,
                "knocked_out_last_turn": bool(s.fell and s.fell == g.turn - 1),
                "prize_cards_known": sorted(g.cards[c].name for c in s.prizes) if own and s.looked else None}

        a = g.asked
        mover = C.mover(g)
        you, foe = side(me), side(1 - me)
        asks = self._ask(g, a, shown, cards) if a is not None and a.seat == me else None  # one that answers itself shows its cards to whoever it asks, and so not to the other side
        return {"turn": g.turn, "active": who.get(mover), "whose_turn": who[g.mover] if g.turn else None,
                "goes_first": who[g.first] if g.turn or g.phase == "setup" and a is not None and a.kind != "first" else None,
                "phase": "over" if g.over else g.phase, "second_attack": g.again,
                "stadium": shown(g.stadium[0], side=who[g.stadium[1]]) if g.stadium else None,
                "you": you, "foe": foe,
                "ask": asks if asks is not None and self.only(g) is None else None,
                "foe_is_asked": a.prompt if a is not None and a.seat != me and a.where in ("play", "words") else None,
                "cards": cards}

    @staticmethod
    def _ask(g: Game, a: C.Ask, shown: Any, cards: dict[str, Any]) -> dict[str, Any]:
        """The question before the person. ``where`` is what the options are, so the board can light them up where
        they lie: in play, in the hand, attached Energy, cards from the deck or the discard pile, or plain words."""
        where, lay = pile_of(g, a), laid(g, a)
        counted = lay is not None and lay.get("counted", False)
        options = list(lay["of"]) if counted else list(a.options)
        s, looked = g.seats[a.seat], [shown(c) for c in a.look]
        picked = [shown(c) for c in a.data[0]] if a.then is C._pick_more and where != "play" else []
        if where == "energy":
            for o in options:
                shown(o)
        elif (pile := {"deck": a.look or s.deck, "discard": s.discard, "hand": s.hand}.get(where)) is not None:
            there = Counter(g.cards[c].name for c in pile if c not in picked)
            for c in (*options, *(c for alike in (lay or {}).get("of", {}).values() for c in alike)):
                shown(c)
                cards[c]["copies_here"] = there[g.cards[c].name]
        for c in (lay or {}).get("cards", ()):
            shown(c)
        return {"words": a.prompt, "where": where, "options": options, "picked": picked, "source": a.source or None,
                "option_words": list(a.words) if a.words and not counted else None,
                "may_stop": "None" if counted and not lay["least"] else a.stop, "looked_at": looked, "lay": lay,
                "gives": gives(g, a.seat) if a.source == "Adrena-Brain" and a.where == "play" else None,
                "final": [o for o in a.options if Pokemon._lasts(g, a.seat, o)]}

    @staticmethod
    def _lasts(g: Game, me: int, option: str) -> bool:
        """Whether this answer cannot be taken back: something hidden is shown after it, the other side moves, or nobody does."""
        after, move = g.copied(), ("pick", option)
        after.quiet = True
        while move is not None:
            C.make(after, move)
            if after.shown >> me & 1 or C.mover(after) != me:
                return True
            move = Pokemon.only(after)
        return False

    @staticmethod
    def _mon(g: Game, me: int, m: Mon, cards: dict[str, Any]) -> str:
        """A Pokémon in play, under the id of the Basic it began as, with every number as it is now."""
        whose = g.owner(m.id)
        s, foe = g.seats[whose], g.seats[1 - whose]
        card = g.face(m)
        front = s.active is m
        target = foe.active if g.phase != "setup" else None

        def strike(i: int, a: Attack) -> dict[str, Any]:
            cost = g.cost(whose, m, a)
            known = {"name": a.name, "cost": [TYPES[c] for c in cost], "text": a.text, "printed": f"{a.damage or ''}{a.sign}",
                     "paid": g.can_pay(whose, m, a), "missing": [TYPES[c] for c in g.unpaid(whose, m, a)],
                     "damage": g.base(whose, m, a), "most": a.most(g, whose, m) if a.most is not None else None}
            if front and whose == me and only_asks(g, me, i):
                known["asks"] = True
            if front and target is not None:
                n, most, at_front, counters = reach(g, whose, m, a)
                all_of_it = (n + (counters if a.counters else 0)) * (2 if g.attacks_twice(whose, m) else 1)  # both blows, and what they leave together
                chosen = 0 if a.flips else max(at_front, counters)  # who attacks may choose the most of it: no coin is counted on
                known |= {"now": n, "now_most": most, "leaves": max(0, g.left(target) - all_of_it),
                          "knocks_out": 0 < g.left(target) <= max(all_of_it, chosen),
                          "weakness": bool(most and g.weakness(1 - whose, g.face(target)) == card.type)}
                if n and not asks_on(g, m, a):
                    known["made_of"] = made_of(g, whose, m, target, known["damage"])
                if not a.harms:
                    known["harmless"] = True
                if a.anywhere:
                    known["anywhere"] = True
                if counters:
                    known["counters"] = counters
                if a.spread and foe.bench and g.stadium_name() != "Battle Cage":
                    known["bench_counters"] = 10 * a.spread
                if g.attacks_twice(whose, m):
                    known["attacks_twice"] = True
                if why := C.why_still(g, whose, m):
                    known["cannot"] = why if whose == g.mover else why.replace("this turn", "next turn")
                if why := nothing(g, whose, m, a, target):
                    known["nothing"] = why
            return known

        unseen = 10 * g.asked.data[1].count(m.id) if theirs_to_spread(g, me) else 0  # told with the last of them
        ability = g.ability(m)
        statuses = [x.capitalize() for x in m.status]
        cards[m.id] = {
            **printed(card), "side": "you" if whose == me else "foe", "place": "active" if front else "bench",
            "hp": g.max_hp(m), "printed_hp": card.hp, "hp_left": max(0, g.max_hp(m) - m.damage + unseen), "damage": m.damage - unseen,
            "energy": [{"id": e, "type": TYPES[g.cards[e].type]} for e in m.energy],
            "tool": {**printed(g.cards[m.tool]), "id": m.tool, "idle": idle(g.cards[m.tool].name, card)} if m.tool else None,
            "attacks": [strike(i, a) for i, a in enumerate(g.attacks(m))],
            "retreat": g.retreat_cost(m), "printed_retreat": card.retreat, "conditions": statuses,
            "notes": [MARKS[what] for what, _, last in m.marks if what in MARKS and g.turn <= last],
            "under": [{"name": g.cards[c].name, "art": picture(g.cards[c])} for c in m.cards[:-1]],
            "new": m.came == g.turn, "evolved_this_turn": bool(m.grew) and m.grew == g.turn,
            "ability_used": bool(ability and ability.once and m.used == g.turn),
            "ability_silenced": card.ability is not None and ability is None}
        if whose == me and ability is not None and ability.name == "Adrena-Brain" and not cards[m.id]["ability_used"]:
            cards[m.id]["gives"] = gives(g, me)
        if whose == me and ability is not None and ability.name in FINDS:
            cards[m.id]["ability_finds"] = True
        if whose == me == g.mover and ability is not None and ability.takes is not None:
            cards[m.id]["attaches"] = ability.takes(g, me)
        if whose == me == g.mover and ability is not None and ability.use is not None and (
                why := C.why_ability(g, me, m) or ("Nothing to use it on" if ability.aims is not None and not ability.aims(g, me, m) else None)):
            cards[m.id]["ability_not"] = why  # while a question is open too, when no move says it
        if m.id in down(g):
            cards[m.id]["fallen"] = True
        if cards[m.id]["ability_silenced"]:
            cards[m.id]["silenced_by"] = silencer(g, m)
        if "confused" in m.status:
            cards[m.id]["hurts_itself_on_tails"] = C.CONFUSION
        for c in (*m.cards[1:], *m.energy, *((m.tool,) if m.tool else ())):  # what lies on it, for who names it: a step, the log
            cards.setdefault(c, printed(g.cards[c]))
        return m.id

    def lines(self, game: Game, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        bot, port = self.bot(seat, deck, "hard", seed), self.port
        d = port.decision(game)
        if d is None or d.seat != seat:
            return []
        out = []
        for line in bot.lines(game, 6):
            world, moves = fork_for_seat(game, seat, port, random.Random(seed)), []
            for move in line:
                here = port.decision(world)
                a = here and next((a for a in port.legal(world, here) if a.id == "|".join(move)), None)
                if a is None or not port.apply(world, a).ok:
                    break
                moves.append(a)
            out.append(tuple(moves))
        return [moves for moves in out if moves]

    def play_out(self, game: Game, seat: str, seed: int) -> float:
        """The dealt match played on for both sides at a glance, a hundredth of a second: 1 if ``seat`` won."""
        end = run_on(game, Policy(), 200)
        return 0.5 if end.winner is None else float(SEATS[end.winner] == seat)

    def buried(self, game: Game) -> list[str]:
        return [c for s in game.seats for c in (*s.deck, *s.prizes)]

    def tell(self, board: dict[str, Any]) -> str:
        """The position in a few lines."""
        cards = board["cards"]

        def named(cid: Any) -> str:
            card = cards.get(cid) if isinstance(cid, str) else None
            return value(card["name"]) if isinstance(card, dict) and "name" in card else "?"

        def mon(cid: Any) -> str:
            c = cards.get(cid) if isinstance(cid, str) else None
            if not isinstance(c, dict) or "hp_left" not in c:
                return "none" if cid is None else "?"
            energy = "?" if not isinstance(c["energy"], list) else ", ".join(
                f"{n} {kind}" for kind, n in Counter(value(e.get("type", "?")) for e in c["energy"]).items()) or "no"
            more = [*(c["conditions"] if isinstance(c["conditions"], list) else ["?"]),
                    *(c["notes"] if isinstance(c["notes"], list) else ["?"]), *([value(c["tool"].get("name", "?"))] if c["tool"] else [])]
            return f"{value(c['name'])} {value(c['hp_left'])}/{value(c['hp'])} HP, {energy} Energy" + "".join(f", {x}" for x in more)

        def side(words: str, s: dict[str, Any]) -> list[str]:
            bench = "; ".join(f"{i}: {mon(c)}" for i, c in enumerate(s["bench"], 1)) if isinstance(s["bench"], list) else "?"
            return [f"{words} Active: {mon(s['active'])}. {words} Prize cards left: {value(s['prizes_left'])}, deck "
                    f"{value(s['deck'])}, hand {value(s['hand_size'])}.", f"{words} Bench: {bench or 'empty'}."]

        whose = {"you": "Your turn", "foe": "Their turn"}.get(board["whose_turn"], "Setting up")  # type: ignore[call-overload]
        you, foe = board["you"], board["foe"]
        lines = [f"Turn {value(board['turn'])}. {whose}.", *side("Your", you), *side("Their", foe)]
        if board["stadium"]:
            lines.append(f"Stadium: {named(board['stadium'])}.")
        if isinstance(you["hand"], list):
            lines.append("Your hand: " + (", ".join(map(named, you["hand"])) or "empty") + ".")
        done = [words for key, words in (("energy_attached_this_turn", "attached Energy"),
                                         ("supporter_played_this_turn", "played a Supporter"),
                                         ("stadium_played_this_turn", "played a Stadium"),
                                         ("retreated_this_turn", "retreated")) if you[key] is True]
        if done:
            lines.append(f"This turn you have {', '.join(done)}.")
        lines += [f"{words} next Stadium has to wait a turn: Scorching Earth." for words, s in (("Your", you), ("Their", foe))
                  if s["no_stadium_on_its_turn"] is True]
        if isinstance(you["prize_cards_known"], list):
            lines.append(f"Your Prize cards, as you know from looking through your deck: {', '.join(map(value, you['prize_cards_known']))}.")
        for words, s in (("Your", you), ("Their", foe)):
            card = cards.get(s["active"]) if isinstance(s["active"], str) else None
            attacks = card.get("attacks") if isinstance(card, dict) else None
            for a in attacks if isinstance(attacks, list) else ():
                if "now" in a:
                    lacks = ["any" if x == "Colorless" else value(x) for x in a["missing"]] if isinstance(a["missing"], list) else ["?"]
                    paid = value(a["cannot"]) if a.get("cannot") else "ready" if a["paid"] is True else f"needs {', '.join(lacks)} Energy"
                    twice = ", twice" if a.get("attacks_twice") is True else ""
                    counters = "".join(f" and {value(a[key])} in damage counters{where}" for key, where in (("counters", ""), ("bench_counters", " on the Bench")) if a.get(key))
                    lines.append(f"{words} {value(a['name'])}: {value(a['now_most'])} damage to the other Active{counters}{twice}{' (' + value(a['nothing']) + ')' if a.get('nothing') else ''}, {paid}.")
        if isinstance(board["ask"], dict) and "words" in board["ask"]:
            lines.append(value(board["ask"]["words"]))
        return "\n".join(lines)


GAME = Pokemon()
