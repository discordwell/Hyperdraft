"""Why a card in the hand cannot be played, in Magic and in a drafted match: what is said is so. Take away what the reason
names (lay the lands, make it your turn) and the card is a move, or something else is in its way."""
from __future__ import annotations

import random
import re
from itertools import combinations_with_replacement
from typing import Any, Iterator, Optional

import pytest

from src.ai.core import needs as N
from src.ai.core.fork import fork
from src.ai.mtg import port as P
from src.cards.cube import BASICS
from src.engine import draft_core as D
from src.engine.mana import ManaType
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType
from src.table.game import Setup
from src.table.games.draft import GAME as DRAFT
from src.table.games.mtg import GAME as MTG
from src.table.guest import Guest, Seat
from src.table.match import Match
from tests.draft.scene import Scene
from tests.draft.test_table import Table
from tests.mtg_small_cards import CARDS
from tests.table.mtg_table import Passer, do, foe_moves, table

LETTER = {word: letter for letter, word in N.COLOURS.items()}
OWN_MAIN = (N.THEIR_TURN, N.WAITS, N.FIGHT, N.MAIN, N.ATTACK_FIRST)


class Magic:
    rules = MTG

    @staticmethod
    def seat(game: Any) -> str:
        return MTG.hand.decision(game).seat

    @staticmethod
    def lay(game: Any, seat: str, colours: tuple[str, ...]) -> None:
        for c in colours:
            card = CARDS[BASICS[c]]
            game.create_object(name=card.name, owner_id=seat, zone=ZoneType.BATTLEFIELD, characteristics=card.characteristics, card_def=card)

    @staticmethod
    def pool(game: Any, seat: str, colours: tuple[str, ...]) -> None:
        for c in colours:
            game.mana_system.get_pool(seat).add(ManaType(c))

    @staticmethod
    def own_main(game: Any, seat: str) -> None:
        tm = game.turn_manager
        tm.turn_state.active_player_id = game.state.active_player = seat
        tm._set_phase(Phase.PRECOMBAT_MAIN)
        tm._set_step(Step.MAIN)
        game.stack.items.clear()
        P._cursor(game)["decision"] = {"seat": seat, "kind": "main"}

    @staticmethod
    def blocked(game: Any, seat: str) -> None:
        P._cursor(game)["decision"] = {"seat": seat, "kind": "respond"}

    @staticmethod
    def land_again(game: Any, seat: str) -> None:
        game.state.lands_played_this_turn = 0


class Drafted:
    rules = DRAFT

    @staticmethod
    def seat(game: Any) -> int:
        return game.g.ask.seat

    @staticmethod
    def lay(game: Any, seat: int, colours: tuple[str, ...]) -> None:
        g = game.g
        for c in colours:
            oid = D.new_id(g)
            g.obj[oid] = D.Obj(oid, D.card_named(BASICS[c]), seat, "bf")
            g.bf.append(oid)

    @staticmethod
    def pool(game: Any, seat: int, colours: tuple[str, ...]) -> None:
        D._set_pool(game.g, seat, game.g.pool[seat] + "".join(colours))

    @staticmethod
    def own_main(game: Any, seat: int) -> None:
        g = game.g
        g.active, g.step, g.ask = seat, "main1", D.Ask(seat, "main")
        g.stack.clear()

    @staticmethod
    def blocked(game: Any, seat: int) -> None:
        game.g.ask = D.Ask(seat, "respond", window="blocks")

    @staticmethod
    def land_again(game: Any, seat: int) -> None:
        game.g.lands = [0, 0] if isinstance(game.g.lands, list) else (0, 0)


def reasons(kind: Any, game: Any) -> dict[str, tuple[str, Optional[str]]]:
    """(name, why not) of every card in the hand of whoever is asked, by id; None for one that is a move."""
    d = kind.rules.hand.decision(game)
    board = kind.rules.board(game, d.seat)
    if board["ask"]["kind"] in ("mulligan", "choice", "target", "divide"):
        return {}
    moves = kind.rules.hand.legal(game, d)
    out = {}
    for oid in board["you"]["hand"]:
        own = [a for a in moves if a.source == oid]
        assert own, f"nothing is said of {board['cards'][oid]['name']}"
        out[oid] = board["cards"][oid]["name"], None if any(a.disabled_reason is None for a in own) else own[0].disabled_reason
    return out


def played(kind: Any, seed: int, moves: int = 170) -> Iterator[Any]:
    """The positions of a random match in which its person is asked."""
    rng = random.Random(seed)
    decks = [d.id for d in kind.rules.decks()]
    match = Match("why", Setup(kind.rules.id, (rng.choice(decks), rng.choice(decks)), 0, "regular", seed), kind.rules)
    for pid in match.bots:
        match.bots[pid] = _Any(seed)
    for _ in range(moves):
        foe_moves(match)
        if match.ended is not None:
            return
        yield match.game
        able = [a for a in match.legal() if a.disabled_reason is None and a.kind not in (*kind.rules.asides, "mana")]
        does = [a for a in able if a.kind not in ("end", "pass", "combat")]
        assert match.act(rng.choice(does if does and rng.random() < 0.75 else able).id) is None


class _Any:
    def __init__(self, seed: int):
        self.rng = random.Random(seed)

    def decide(self, game: Any, decision: Any, port: Any) -> Any:
        return self.rng.choice([a for a in port.legal(game, decision) if not a.disabled_reason])


def after(kind: Any, game: Any, oid: str, change: Any, *with_: Any) -> Optional[str]:
    """Why the card is no move once ``change`` is made to a copy; None when it is one."""
    then = fork(game)
    change(then, kind.seat(then), *with_)
    after.world = then
    return reasons(kind, then)[oid][1]


def colours(kind: Any, game: Any, oid: str) -> str:
    """The colours of mana the card can be cast for, or any where it wants none."""
    card = kind.rules.board(game, kind.rules.hand.decision(game).seat)["cards"][oid]
    return "".join(c for c in "WUBRG" if c in f"{card['cost']}{card.get('also', '')}") or "G"


def lifted(kind: Any, game: Any, oid: str, why: str) -> tuple[Any, Optional[str]]:
    """The position without what ``why`` names, and what is said of the card there."""
    if why in OWN_MAIN:
        change, handfuls = (lambda then, seat, _: kind.own_main(then, seat)), [()]
    elif why == N.BLOCK_FIRST:
        change, handfuls = (lambda then, seat, _: kind.blocked(then, seat)), [()]
    elif re.fullmatch(r"\w+ lands? a turn", why):
        change, handfuls = (lambda then, seat, _: kind.land_again(then, seat)), [()]
    else:
        assert why.startswith("Needs "), why
        lay = "land" in why or any(b in why for b in BASICS.values())
        change = kind.lay if lay else kind.pool
        if amount := re.fullmatch(r"Needs (\d+) more (land|mana)s?", why):
            n, own = int(amount.group(1)), colours(kind, game, oid)
            fewer = list(combinations_with_replacement(own, n - 1))
            for some in {fewer[0], fewer[len(fewer) // 2], fewer[-1]}:
                assert (after(kind, game, oid, change, some) or "").startswith("Needs "), f"{why}: {some} is enough"
            handfuls = sorted(combinations_with_replacement(own, n), key=lambda some: -len(set(some)))      # every colour of it among them, first
        elif basic := re.fullmatch(r"Needs (\d+) more (Plains|Island|Swamp|Mountain|Forest)s?", why):
            n, colour = int(basic.group(1)), next(c for c, name in BASICS.items() if name == basic.group(2))
            assert after(kind, game, oid, change, (colour,) * (n - 1)), f"{why}: fewer are enough"
            handfuls = [(colour,) * n]
        elif either := re.fullmatch(r"Needs 1 more (\w+(?: or \w+)*)", why):
            named = [LETTER[w] for w in either.group(1).split(" or ")]
            for c in "WUBRG":
                assert ((after(kind, game, oid, change, (c,)) or "").startswith("Needs ")) == (c not in named), f"{why}: {c}"
            handfuls = [(c,) for c in named]
        else:
            handfuls = [tuple(c for n, word in re.findall(r"(\d+) more (\w+)", why) for c in LETTER[word] * int(n))]
            assert handfuls[0], why
    said = []
    for some in handfuls:
        now = after(kind, game, oid, change, some)
        if now is None or not (now.startswith("Needs ") and why.startswith("Needs ")):
            return after.world, now
        said.append(now)
    raise AssertionError(f"{why}: with it gone it is still {sorted(set(said))}")


@pytest.mark.parametrize("kind", [Magic, Drafted])
def test_every_card_that_is_no_move_says_why_and_that_is_the_reason(kind):
    rng, seen, checked = random.Random(3), set(), set()
    for seed in range(6):
        for game in played(kind, seed):
            stuck = {oid: said for oid, said in reasons(kind, game).items() if said[1] is not None and said not in checked}
            for oid, (name, why) in rng.sample(sorted(stuck.items()), min(len(stuck), 1)):
                checked.add((name, why))
                then, chain = game, [why]
                while why is not None and why != N.NO_AIM:
                    then, why = lifted(kind, then, oid, why)
                    assert why not in chain, f"{name}: {chain}, and then {why} again"
                    chain.append(why)
                seen.update(re.sub(r"\d+", "n", w) for w in chain if w)
    assert len(checked) > 60
    assert {N.THEIR_TURN, "Needs n more land", "Needs n more lands", "Needs n more mana", "One land a turn", N.NO_AIM} <= seen, seen


def why(match: Match, name: str) -> Optional[str]:
    board = match.board()
    return next((a.disabled_reason for a in match.legal() if a.source in board["you"]["hand"] and board["cards"][a.source]["name"] == name), "it says nothing")


def test_magic_says_it_as_a_person_would():
    hand = ["Hired Claw", "Nova Hellkite", "Lightning Strike", "Mountain", "Mountain"]
    match = table({"hand": hand}, {})
    assert (why(match, "Hired Claw"), why(match, "Lightning Strike")) == ("Needs 1 more land", "Needs 2 more lands")
    assert why(match, "Nova Hellkite") == "Needs 3 more lands", "for its warp cost, {2}{R}, and not for {3}{R}{R}"
    do(match, "Play Mountain")
    assert (why(match, "Hired Claw"), why(match, "Mountain"), why(match, "Lightning Strike")) == (None, "One land a turn", "Needs 1 more land")
    do(match, "Cast Hired Claw")
    assert why(match, "Lightning Strike") == "Needs 2 more mana", "the one land is spent: a land more would not do"


def test_magic_names_the_colour_where_a_land_in_sight_would_not_do():
    match = table({"hand": ["Llanowar Elves", "Swamp"]}, {})
    assert why(match, "Llanowar Elves") == "Needs 1 more green"
    match = table({"hand": ["Day of Judgment"], "board": ["Island", "Island", "Plains", "Island"]}, {})
    assert why(match, "Day of Judgment") == "Needs 1 more white"


def test_a_sapling_nursery_counts_the_forest_that_makes_it_cheaper():
    """It costs {1} less for each Forest: with four of them it costs {2}{G}{G}, with three {3}{G}{G}."""
    match = table({"hand": ["Sapling Nursery"], "board": ["Forest"] * 3}, {})
    assert why(match, "Sapling Nursery") == "Needs 1 more Forest"


def test_magic_says_when_nothing_is_there_to_aim_at():
    you = {"hand": ["No More Lies"], "board": ["Island", "Plains"]}
    match = table(you, {"hand": ["Llanowar Elves"], "board": ["Forest"]})
    assert why(match, "No More Lies") == N.NO_AIM
    match = table(you, {"hand": ["Llanowar Elves"], "board": ["Forest"]}, bot=lambda: Passer(["Cast"]), active="foe")
    assert why(match, "No More Lies") is None


def test_the_draft_says_what_else_stands_in_the_way():
    def said(scene: Scene, name: str) -> Optional[str]:
        t = Table(scene)
        return next(a.disabled_reason for a in t.moves().values() if a.source == scene.id(name))

    assert said(Scene(hand=("Village Rites",), colours="B"), "Village Rites") == "No creature to sacrifice"
    assert said(Scene(hand=("Village Rites",), mine=("Vorstclaw",), colours="B"), "Village Rites") is None
    assert said(Scene(hand=("Claustrophobia",), colours="U"), "Claustrophobia") == N.NO_AIM
    assert said(Scene(hand=("Terminate",), theirs=("Vorstclaw",), colours="B", lands=2), "Terminate") == "Needs 1 more red"


@pytest.mark.parametrize("rules", [MTG, DRAFT])
def test_a_visiting_ai_reads_the_same_reason(rules):
    decks = [d.id for d in rules.decks()]
    match = Match("guest", Setup(rules.id, (decks[0], decks[1]), None, "regular", 5, guest=0), rules)
    foe_moves(match)
    seat = Seat(match, Guest("BCDF-GHJK"))
    while match.board(seat=seat.seat)["ask"]["kind"] != "main":
        assert match.act(next(a for a in match.legal(seat.seat) if a.disabled_reason is None).id, seat.seat) is None
        foe_moves(match)
    no = next(a for a in match.legal(seat.seat) if a.disabled_reason and a.kind == "cast")
    assert no.disabled_reason not in seat.report(), "what it cannot do is not in the list of what it can"
    assert f"{no.label}: {no.disabled_reason}" in seat.make([no.label])[1]


def kept_home(match: Match) -> dict[str, Optional[str]]:
    """Why each creature of yours cannot attack, by its name; None for one that can."""
    cards = match.board()["cards"]
    return {cards[a.source]["name"]: a.disabled_reason for a in match.legal() if a.kind == "send"}


def test_a_creature_that_cannot_attack_says_why():
    """Magic and the draft offered no move for it and gave no reason, so nobody could be told why it stays at home."""
    match = table({"hand": ["Llanowar Elves"], "board": ["Forest", "Hired Claw", ("Icetill Explorer", {"tapped": True}), "Demon Wall"]}, {})
    do(match, "Cast Llanowar Elves")
    assert kept_home(match) == {"Hired Claw": None, "Icetill Explorer": N.TAPPED, "Demon Wall": N.DEFENDS, "Llanowar Elves": N.CAME}

    scene = Scene(mine=("Vorstclaw", "Vorstclaw", "Wall of Omens"), colours="G")
    scene.g.obj[scene.id("Vorstclaw#2")].tapped = True
    said = [(a.disabled_reason, a.source) for a in Table(scene).moves().values() if a.kind == "send"]
    assert said == [(None, scene.id("Vorstclaw")), (N.TAPPED, scene.id("Vorstclaw#2")), (N.DEFENDS, scene.id("Wall of Omens"))]


@pytest.mark.parametrize("kind", [Magic, Drafted])
def test_what_is_said_of_a_creature_that_stays_at_home_is_so(kind):
    """Over played matches: whoever is asked who attacks is told of each creature of theirs either that it can or why not, and as its card shows it."""
    seen = set()
    for seed in range(6):
        for game in played(kind, seed, 90):
            d = kind.rules.hand.decision(game)
            sends = {a.source: a.disabled_reason for a in kind.rules.hand.legal(game, d) if a.kind in ("send", "home")}
            board = kind.rules.board(game, d.seat) if any(sends.values()) else None
            for oid, why in sends.items():
                if why in (None, "has to attack") or why.endswith("has to attack"):
                    continue
                card = board["cards"][oid]
                assert oid in board["you"]["creatures"] and why in (N.DEFENDS, N.TAPPED, N.CAME)
                assert card.get("tapped") if why == N.TAPPED else card.get("sick") if why == N.CAME else "defender" in card["keywords"], (card["name"], why)
                seen.add(why)
    assert {N.TAPPED, N.CAME} <= seen
