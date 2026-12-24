"""What a seat at Pokémon is owed: it sees only what it may, a deal of the rest keeps that, and every move has its
own words."""
from __future__ import annotations

import json
import random
from collections import Counter

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.seeds import bot_rng
from src.ai.pokemon import registry
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import HAND, PORT, SEATS
from src.ai.pokemon.think import options
from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import DECKS
from src.engine import pokemon_core as C
from src.table.game import Setup
from src.table.games.pokemon import GAME, down
from src.table.match import UNSURE, Match
from tests.cards.pokemon.test_printed_cards import attack, position


def games(seed: int, n: int = 4):
    """Every decision of a few matches played at random."""
    rng = random.Random(seed)
    for _ in range(n):
        decks = rng.choice(list(DECKS)), rng.choice(list(DECKS))
        g = registry.build_match(rng.getrandbits(30), *decks, lambda s: None, lambda s: None).game
        while (d := PORT.decision(g)) is not None:
            yield g, d
            moves = PORT.legal(g, d)
            assert PORT.apply(g, rng.choice(moves[:-1] if len(moves) > 1 and rng.random() < 0.9 else moves)).ok


@pytest.mark.parametrize("seed", range(3))
def test_a_deal_of_what_is_hidden_changes_nothing_the_seat_sees(seed):
    for g, d in games(seed):
        for seat in SEATS:
            world = fork_for_seat(g, seat, PORT, bot_rng(seed))
            assert PORT.view(world, seat) == PORT.view(g, seat)
            assert sorted(c for s in world.seats for c in (*s.deck, *s.hand, *s.prizes)) == sorted(
                c for s in g.seats for c in (*s.deck, *s.hand, *s.prizes)) or g.phase == "setup"
        world = fork_for_seat(g, d.seat, PORT, bot_rng(seed))
        assert [a.id for a in PORT.legal(world, d)] == [a.id for a in PORT.legal(g, d)]
        for a in PORT.legal(world, d)[:6]:
            assert PORT.apply(fork_for_seat(g, d.seat, PORT, bot_rng(seed)), a).ok


def test_the_board_names_nothing_hidden_and_every_move_has_its_own_words():
    for g, d in games(5, 6):
        me = SEATS.index(d.seat)
        board = json.dumps(GAME.board(g, d.seat))
        foe = g.seats[1 - me]
        hidden = [*foe.deck, *foe.prizes, *(c for c in foe.hand if c not in foe.seen), *g.seats[me].prizes]
        if g.phase == "setup":
            hidden += [m.id for m in foe.mons()]
        assert not [c for c in hidden if f'"{c}"' in board]
        moves = HAND.legal(g, d)
        labels = [a.label for a in moves]
        assert len(set(labels)) == len(labels), sorted(x for x in labels if labels.count(x) > 1)
        assert all(a.disabled_reason for a in moves if a.id not in {b.id for b in moves if not b.disabled_reason})
        assert {a.id for a in PORT.legal(g, d)} <= {a.id for a in moves if not a.disabled_reason}
        assert GAME.tell(json.loads(board))


def test_a_set_of_cards_a_bot_picks_in_an_order_of_its_own_can_be_played_again():
    """Chien-Pao's Hail Blade: the bot named its Energy in an order that the list, which names each set once, leaves
    out. Five of eight such matches could not be opened again after a restart."""

    class AnyOrder:
        def __init__(self, seed: int):
            self.rng, self.unlisted = random.Random(seed), 0

        def decide(self, g, d, port):
            move = self.rng.choice(C.moves(g))
            self.unlisted += "|".join(move) not in {a.id for a in port.legal(g, d)}
            return PORT.action(g, SEATS.index(d.seat), move)

    unlisted = 0
    for seed in range(4):
        match = Match("m", Setup("pokemon", ("Chien-Pao", "Gardevoir"), 0, "regular", seed))
        bot, rng = AnyOrder(seed), random.Random(seed)
        match.bots = dict.fromkeys(match.bots, bot)
        for _ in range(80):
            if match.ended is None and not match.foe_step():
                match.act(rng.choice([a for a in match.legal() if not a.disabled_reason]).id)
        assert Match.replay("m", match.setup, match.log).board() == match.board()
        unlisted += bot.unlisted
    assert unlisted, "every pick was on the list: this shows nothing"


def test_a_preview_never_calls_a_coin_sure():
    first, looked = ("bench", "opening", "opening_bench", "energy", "evolve"), 0
    for seed in range(60):
        match = Match("m", Setup("pokemon", ("Festival", "Charizard"), 0, "regular", seed))
        for _ in range(60):
            if match.ended or looked >= 4:
                break
            if match.bot_to_move:
                match.foe_step()
                continue
            board = match.board()
            foe, attacks = board["foe"]["active"], (board["cards"].get(board["you"]["active"]) or {}).get("attacks", ())
            for i, a in enumerate(attacks):
                can = any(m.id == f"attack|{i}" and not m.disabled_reason for m in match.legal())
                if can and a["name"] == "Tumbling Attack" and a["now"] < a["now_most"] and not a["knocks_out"]:
                    assert match.preview(f"attack|{i}")["board"]["cards"][foe]["hp_left"] == UNSURE
                    looked += 1
            moves = [m for m in match.legal() if not m.disabled_reason]
            match.act(min(moves, key=lambda m: (m.kind not in first, m.kind == "end")).id)
    assert looked >= 4


def test_damage_counters_of_one_attack_are_told_as_one_step():
    order = {"bench": 0, "pick": 1, "part": 1, "energy": 2, "stop": 3, "end": 4}
    for seed in range(12):
        match = Match("m", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
        while not match.ended and len(match.steps) < 400:
            if match.bot_to_move:
                match.foe_step()
            else:
                match.act(min((m for m in match.legal() if not m.disabled_reason), key=lambda m: order.get(m.kind, 9)).id)
        told = [(a.board, b) for a, b in zip(match.steps, match.steps[1:]) if b.by == "foe" and "damage counter" in b.label]
        if told:
            break
    assert told
    for board, step in told:
        many, each = step.label.removeprefix("Puts ").split(" damage counters: ")
        laid = sum(int(x.split(" on ")[0]) for x in each.split(", "))
        assert int(many) == laid and (laid == 6 or match.ended or any(b["kind"] == "ko" for b in step.beats))
        fell = [b for b in step.beats if b["kind"] == "counters"]
        assert sum(b["n"] for b in fell) == 10 * laid
        assert all(b["left"] == max(0, board["cards"][b["on"]]["hp_left"] - b["n"]) for b in fell)


def test_the_counter_that_ends_the_question_early_is_told_like_the_last_of_six():
    """Else a bot that wins with its second counter has put nobody knows what where."""
    g = position([("Dragapult ex", "RP")], ["Iron Hands ex", ("Pidgey", "", 40), "Ralts"], prizes=(1, 6))
    attack(g, "Phantom Dive")
    pidgey, ralts = [m.id for m in g.seats[1].bench]
    kinds = lambda: {a.id: a.kind for a in PORT.legal(g, PORT.decision(g))}
    assert GAME.board(g, SEATS[0])["ask"]["lay"] == {"many": 6, "each": 10, "put": {}}
    assert set(kinds().values()) == {"part"}
    C.make(g, ("pick", pidgey))
    assert GAME.board(g, SEATS[0])["ask"]["lay"] == {"many": 5, "each": 10, "put": {pidgey: 1}}
    assert kinds() == {f"pick|{pidgey}": "pick", f"pick|{ralts}": "part"}


def plate(g: C.Game, seat: int, name: str) -> dict:
    board = GAME.board(g, SEATS[0])
    active = board["cards"][board["you" if seat == 0 else "foe"]["active"]]
    return next(a for a in active["attacks"] if a["name"] == name)


def test_what_a_pokemon_shows_that_attacks_twice_is_what_both_blows_do():
    """Dipplin's plate said 20 while the festival made it hit twice, and 40 were lost."""
    g = position(["Raikou"], [("Dipplin", "G"), "Applin", "Applin", "Applin"], stadium="Festival Grounds")
    g.seats[0].active.damage = 40  # 80 left
    a = plate(g, 1, "Do the Wave")
    assert (a["now"], a["attacks_twice"], a["leaves"], a["knocks_out"]) == (60, True, 0, True)
    g.mover = 1
    attack(g, "Do the Wave")
    assert "attacks_twice" not in plate(g, 1, "Do the Wave")  # one is made: the second is the last
    attack(g, "Do the Wave")
    assert g.over


@pytest.mark.parametrize("name, energy, attack_name, missing, why", [
    ("Dreepy", "R", "Petty Grudge", ["Psychic"], "Needs Psychic Energy"),
    ("Munkidori", "D", "Mind Bend", ["Psychic"], "Needs Psychic Energy"),
    ("Raikou", "", "Electro Fall", ["Lightning", "Lightning"], "Needs 2 Lightning Energy"),
    ("Miraidon ex", "L", "Photon Blaster", ["Lightning", "Colorless"], "Needs Lightning and 1 more Energy"),
    ("Chien-Pao ex", "WW", "Hail Blade", [], None)])
def test_an_attack_names_the_energy_it_still_needs(name, energy, attack_name, missing, why):
    """The beads were filled by their number: a Fire Energy showed as the Psychic one an attack asks for."""
    g = position([(name, energy)], ["Raikou"])
    a = plate(g, 0, attack_name)
    assert (a["missing"], a["paid"]) == (missing, not missing)
    i = next(i for i, x in enumerate(g.attacks(g.seats[0].active)) if x.name == attack_name)
    assert C.why_attack(g, 0, i) == why


def test_what_is_missing_and_what_can_be_paid_agree():
    for g, _ in games(9, 6):
        for i, s in enumerate(g.seats):
            for m in s.mons():
                assert all(g.can_pay(i, m, a) == (not g.unpaid(i, m, a)) for a in g.attacks(m))


def test_an_attack_that_cannot_be_made_this_turn_says_so_though_it_is_paid():
    """On the first turn Energy given to the Active was previewed as an attack that is ready."""
    g = position([("Pidgey", "R")], ["Raikou"], turn=1)
    assert (plate(g, 0, "Gust")["paid"], plate(g, 0, "Gust")["cannot"]) == (True, "No attack on the very first turn")
    assert "cannot" not in plate(g, 1, "Electro Fall")
    g = position([("Miraidon ex", "LLL"), "Raikou"], ["Raikou", "Raikou"])
    attack(g, "Photon Blaster")
    g.mover, g.turn, g.asked = 0, 7, None
    assert plate(g, 0, "Photon Blaster")["cannot"] == "Miraidon ex can't attack this turn"


def test_an_attack_that_does_nothing_says_why():
    """Safeguard only took the number away, and the board told the player to attack into it (2026-12-22)."""
    a = plate(position([("Miraidon ex", "LLL")], ["Mimikyu"]), 0, "Photon Blaster")
    assert a["now"] == 0 and a["nothing"].startswith("Safeguard")
    assert "nothing" not in plate(position([("Raikou", "LLL")], ["Mimikyu"]), 0, "Electro Fall")
    assert "nothing" not in plate(position([("Miraidon ex", "LLL")], ["Munkidori"]), 0, "Photon Blaster")


TOOLS = [None, *(c.name for c in CARDS.values() if c.kind == C.TOOL)]
STADIUMS = [None, *(c.name for c in CARDS.values() if c.kind == C.STADIUM)]
POKEMON = [c for c in CARDS.values() if c.kind == C.POKEMON]


@pytest.mark.parametrize("attacker", [c for c in POKEMON if c.attacks], ids=lambda c: c.name)
def test_what_a_plate_says_is_what_the_attack_does(attacker):
    """Ghost Eye said nothing where it does 70, and Cruel Arrow 0 where it had the Bench to go for (2026-12-23)."""
    rng, made = random.Random(attacker.name), 0
    for target in POKEMON:
        hurt = lambda c: 10 * rng.randrange(0, c.hp // 10)
        g = position([(attacker.name, "RRWWLLPPDDGG", hurt(attacker), rng.choice(TOOLS)), "Ralts", ("Raikou", "", 40)],
                     [(target.name, rng.choice(["", "R", "DD", "PPP"]), hurt(target), rng.choice(TOOLS)), *rng.choice([(), ("Pidgey", ("Dreepy", "", 30))])],
                     stadium=rng.choice(STADIUMS))
        for i, a in enumerate(g.attacks(g.seats[0].active)):
            if ("attack", str(i)) not in C.moves(g):
                continue
            says, h, front = plate(g, 0, a.name), g.copied(), g.seats[1].active.id
            hp, damage, counters, on_bench, fell = g.left(g.seats[1].active), 0, 0, 0, False
            for n in range(20):
                before, action = h.copied(), PORT.named(h, f"attack|{i}") if h.asked is None else rng.choice(PORT.legal(h, PORT.decision(h)))
                PORT.apply(h, action)
                for b in GAME.beats(before, h, action, SEATS[0]):
                    damage += b["n"] if b["kind"] == "damage" and b["on"] == front else 0
                    counters += b["n"] if b["kind"] == "counters" and b["on"] == front else 0
                    on_bench += b["n"] if b["kind"] == "counters" and b["on"] != front else 0
                    fell |= b["kind"] == "ko" and b["on"] == front
                if h.over or h.mover != 0 or h.asked is not None and h.asked.seat != 0 or h.asked is None and n >= (1 if says.get("attacks_twice") else 0):
                    break
            where = f"{a.name} at {target.name}"
            made += 1
            times = 1 + ("attacks_twice" in says and not (fell and damage == says["now"]))
            assert times * says["now"] <= damage <= times * says["now_most"], where
            if a.name != "Genome Hacking":  # what it copies is chosen first
                assert counters == says.get("counters", 0), where
                assert on_bench <= says.get("bench_counters", 0), where
            if says["now"] + says.get("counters", 0) >= says["now_most"]:  # nothing is left to a choice or a coin
                assert says["knocks_out"] == fell, where
            else:
                assert fell <= (says["now_most"] >= hp), where
                assert says["knocks_out"] <= (says["now_most"] + says.get("counters", 0) >= hp), where
            if "made_of" in says:
                m = says["made_of"]
                assert (m["from"] + sum(x["n"] for x in m["adds"])) * (2 if m["doubled"] else 1) - m["resisted"] == says["now"], where
            assert (says["now_most"] == 0 and "counters" not in says and bool(a.damage or a.amount or a.most)) == ("nothing" in says), where
    assert made


def test_a_plate_of_a_pokemon_that_puts_counters_says_how_many_and_who_falls():
    g = position([("Mimikyu", "PP")], [("Grookey", "", 0), "Ralts"])
    a = plate(g, 0, "Ghost Eye")
    assert (a["now"], a["counters"], a["leaves"], a["knocks_out"]) == (0, 70, 0, True) and "nothing" not in a
    a = plate(position([("Dragapult ex", "RP")], ["Iron Hands ex", "Ralts"]), 0, "Phantom Dive")
    assert (a["now"], a["bench_counters"]) == (200, 60) and "counters" not in a
    assert "bench_counters" not in plate(position([("Dragapult ex", "RP")], ["Iron Hands ex"]), 0, "Phantom Dive")


def test_an_attack_that_asks_for_energy_says_what_it_comes_to_with_what_was_thrown():
    """"Up to 180" stood on Chien-Pao ex with one Energy of four thrown, where 240 could still come (2026-12-24)."""
    g = position([("Chien-Pao ex", "WW"), ("Baxcalibur", "WW")], ["Charizard ex"])
    C.make(g, ("attack", "0"))
    for thrown in range(4):
        a = plate(g, 0, "Hail Blade")
        assert (a["now"], a["now_most"], GAME.board(g, SEATS[0])["ask"]["lay"]["harm"][0]) == (60 * thrown, 240, 60 * thrown) and "made_of" not in a
        C.make(g, next(m for m in C.moves(g) if m[0] == "pick"))
    assert g.asked is None and g.seats[1].active.damage == 240


def test_an_attack_that_may_go_for_the_bench_is_not_nothing_past_safeguard():
    arrow = lambda *theirs: plate(position([("Fezandipiti ex", "DDD")], theirs), 0, "Cruel Arrow")
    assert arrow("Mimikyu", "Ralts")["now_most"] == 100 and "nothing" not in arrow("Mimikyu", "Ralts")
    assert arrow("Mimikyu")["nothing"].startswith("Safeguard")


def test_who_is_sent_in_goes_to_the_active_spot():
    g = position(["Dreepy", "Ralts", "Pidgey"], ["Raikou"])
    g.leave(0, g.seats[0].active)
    C._promote(g, 0)
    asked = PORT.legal(g, PORT.decision(g))
    assert [(a.source, a.targets, a.placement) for a in asked] == [(m.id, (), "active") for m in g.seats[0].bench]


def test_harm_is_seen_to_come_from_the_attack_that_does_it():
    def told(g: C.Game, move_id: str) -> dict:
        before, action = g.copied(), PORT.named(g, move_id)
        PORT.apply(g, action)
        beats = GAME.beats(before, g, action, SEATS[0])
        at = next(i for i, b in enumerate(beats) if b["kind"] in ("damage", "counters"))
        assert beats[at - 1]["kind"] == "strike" and beats[at - 1]["by"] == by
        return beats[at - 1]

    g = position([("Fezandipiti ex", "RRR")], ["Dreepy", "Ralts"])  # it asks for its target first
    by = g.seats[0].active.id
    attack(g, "Cruel Arrow")
    bench = g.seats[1].bench[0].id
    assert (one := told(g, f"pick|{bench}"))["name"] == "Cruel Arrow" and one["at"] == [bench]
    g = position([("Mew ex", "RRR")], [("Dragapult ex", "RP"), "Dreepy"])  # it strikes as the one it copies
    by = g.seats[0].active.id
    attack(g, "Genome Hacking")
    assert told(g, "pick|1")["name"] == "Phantom Dive"


def test_a_card_that_trips_over_its_targets_has_an_empty_list_of_them(monkeypatch):
    """It had a tuple, which the compiled core refuses: with such a card in hand a move was taken back."""
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")

    def broken(g, me, m=None):
        raise RuntimeError

    card = C.Card(id="x", name="X", kind=C.ITEM, aims=broken, ability=C.Ability("Y", aims=broken))
    assert card.aims(None, 0) == [] and card.ability.aims(None, 0) == []


@pytest.mark.parametrize("seed", range(3))
def test_what_a_question_calls_final_is_what_undo_cannot_take_back(seed):
    """One click is the whole answer where it can be taken back (2026-12-24), so the page has to know beforehand where it can."""
    rng, held = random.Random(seed), {True: 0, False: 0}
    for deck in sorted(DECKS):
        match = Match("m", Setup("pokemon", (deck, "Dragapult"), 0, "regular", rng.getrandbits(20)))
        match.bots["p2"].decide = lambda g, d, port: rng.choice(port.legal(g, d))
        while not match.ended and len(match.moves) < 250:
            if match.bot_to_move:
                match.foe_step()
                continue
            ask, moves = match.board()["ask"], [m for m in match.legal() if not m.disabled_reason]
            move = rng.choice([m for m in moves if m.kind != "end"] or moves)
            match.act(move.id)
            if ask is not None and move.id.startswith("pick|"):
                lasts = move.id.split("|")[1] in ask["final"]
                held[lasts] += 1
                assert (match.undo_refusal is not None) == lasts, move
    assert min(held.values()) > 5, held


def test_only_the_first_look_through_the_deck_shows_something_new():
    """From then on a seat knows its Prize cards, so what it discards for a second search can be taken back."""
    deck = ["Dreepy", "Fire Energy", "Iono"]
    g = position(["Dreepy"], ["Raikou"], hand=["Nest Ball", "Buddy-Buddy Poffin"], deck=deck)
    ball, poffin = g.seats[0].hand
    chance = lambda card: {a.id.split("|")[1]: a.chance for a in HAND.legal(g, HAND.decision(g)) if a.kind == "play"}[card]
    assert chance(ball) and chance(poffin)
    C.make(g, ("play", ball))
    while g.asked is not None:
        C.make(g, C.moves(g)[0])
    assert g.seats[0].looked and not chance(poffin)


def test_before_the_first_turn_only_what_has_two_answers_is_asked():
    """The only Basic goes forward and the match begins by themselves, each a step of its own; the rest is the person's."""
    held = {"asked": 0, "alone": 0}
    for seed in range(12):
        match = Match("m", Setup("pokemon", ("Dragapult", "Charizard"), 0, "regular", seed))
        while match.board()["turn"] == 0 and not match.ended:
            if match.bot_to_move:
                match.foe_step()
                continue
            moves = [m for m in match.legal() if not m.disabled_reason]
            assert match.board()["ask"] is not None and len(moves) > 1, (seed, moves)
            held["asked"] += 1
            match.act(moves[0].id)
        mine = [s.label for s in match.steps if s.by == "you" and s.label != "Go first"]
        assert mine[0].startswith("Start with") and mine[-1] == "Ready", (seed, mine)
        held["alone"] += len(mine)
        again = Match.replay("m", match.setup, match.moves)
        assert again.board() == match.board() and [s.label for s in again.steps] == [s.label for s in match.steps]
    assert held["asked"] and held["alone"] > held["asked"], held


def alone(g: C.Game) -> list[str]:
    """What the table answers by itself from here, in the words the person reads."""
    said = []
    while (only := GAME.only(g)) is not None:
        assert only[1] in GAME.board(g, SEATS[g.asked.seat])["cards"]  # by this the table knows that it is not the other side's to see
        said.append(next(m.label for m in PORT.legal(g, PORT.decision(g)) if m.id == "|".join(only)))
        C.make(g, only)
    return said


def test_whoever_is_the_only_one_is_taken():
    """A critic's two (24 December 2026): Technical Machine takes two and there are two, Secret Box finds one kind of Stadium."""
    two = position([("Mimikyu", "P", 0, "Technical Machine: Evolution"), "Ralts", "Charmander"], ["Miraidon ex"],
                   deck=["Kirlia", "Charmeleon", "Fire Energy", "Fire Energy"])
    attack(two, "Evolution")
    assert alone(two) == ["Evolve Ralts (Bench 1)", "Evolve Charmander (Bench 2)"]
    assert [two.face(m).name for m in two.seats[0].bench] == ["Kirlia", "Charmeleon"] and two.asked is None

    box = position(["Mimikyu"], ["Miraidon ex"], hand=["Secret Box", "Ultra Ball", "Iono", "Rare Candy"],
                   deck=["Nest Ball", "Switch", "Rescue Board", "Iono", "Arven", "Artazon"])
    C.make(box, ("play", box.seats[0].hand[0]))
    assert alone(box) and not box.seats[0].hand and box.asked.prompt == "Secret Box: take an Item"  # there are two of these
    C.make(box, ("pick", box.asked.options[0]))
    assert alone(box) == ["Take Rescue Board"] and box.asked.prompt == "Secret Box: take a Supporter"
    C.make(box, ("pick", box.asked.options[0]))
    assert alone(box) == ["Take Artazon"] and box.asked is None and len(box.seats[0].hand) == 4


def test_what_is_worth_a_thought_is_asked():
    """Three can evolve and two may; the one kind of Basic left is worth two Prize cards on the Bench; how many is up to who plays."""
    three = position([("Mimikyu", "P", 0, "Technical Machine: Evolution"), "Ralts", "Ralts", "Charmander"], ["Miraidon ex"],
                     deck=["Kirlia", "Kirlia", "Charmeleon"])
    attack(three, "Evolution")
    nest = position(["Mimikyu"], ["Miraidon ex"], hand=["Nest Ball"], deck=["Fezandipiti ex", "Iono"])
    C.make(nest, ("play", nest.seats[0].hand[0]))
    vessel = position(["Charmander"], ["Miraidon ex"], hand=["Earthen Vessel", "Iono"], deck=["Fire Energy", "Iono"])
    C.make(vessel, ("play", vessel.seats[0].hand[0]))
    for g, options_ in (three, 3), (nest, 1), (vessel, 1):
        assert alone(g) == [] and len(g.asked.options) == options_ and g.asked.stop


def ends(g: C.Game, source: str, left: list[int]) -> set[str]:
    """How the table can lie once all of one card's questions are answered; ``left`` is how many answers are followed."""
    def names(cards):
        return sorted(g.cards[c].name for c in cards)

    def mon(m):
        return names(m.cards), names(m.energy), m.tool and g.cards[m.tool].name, m.damage, m.status, m.marks

    if g.asked is None or g.asked.source != source:
        return {repr((g.turn, g.phase, g.over, g.asked and g.asked.kind, [
            (s.active and mon(s.active), sorted(map(mon, s.bench), key=repr), names(s.hand), names(s.deck), names(s.discard)) for s in g.seats]))}
    out = set()
    for move in C.moves(g):
        left[0] -= 1
        if left[0] < 0:
            raise OverflowError
        C.make(after := g.copied(), move)
        out |= ends(after, source, left)
    return out


def test_no_question_is_asked_whose_every_answer_leads_to_the_same_table():
    policy, seen = Policy(), Counter()
    for seed in range(30):
        g = registry.build_match(seed, *random.Random(seed).sample(list(DECKS), 2), lambda s: None, lambda s: None).game
        while (seat := C.mover(g)) is not None and g.turn < 60:
            listed = options(g)
            if (a := g.asked) is not None and a.source:
                only, first = GAME.only(g), None
                seen["alone" if only else "asked"] += 1
                try:
                    for move in C.moves(g) if only is None else ():
                        C.make(after := g.copied(), move)
                        led = ends(after, a.source, [60])
                        if first is not None and led != first:
                            break
                        first = led
                    else:
                        assert only, (seed, a.prompt, a.options)
                except OverflowError:
                    pass
            C.make(g, listed[0] if len(listed) == 1 else policy.best(g, seat, listed))
    assert seen["alone"] > 20 and seen["asked"] > 200, seen


@pytest.mark.parametrize("hurt, gives", [
    ((60, 0, 0), {0: 3}),
    ((60, 10, 20), {0: 3, 1: 1, 2: 2}),
    ((0, 20, 20), {1: 2}),  # the same to the last point: the rules take the first
])
def test_the_page_knows_whose_damage_counters_stand_ready_and_how_many(hurt, gives):
    """It answers from whom and how many with the press on whom they are for: what it says must be what is asked."""
    g = position([("Munkidori", "D", hurt[0]), ("Mimikyu", "", hurt[1]), ("Mimikyu", "", hurt[2])], ["Miraidon ex"])
    mine, theirs = [m.id for m in g.seats[0].mons()], g.seats[1].active.id
    ready = {mine[i]: n for i, n in gives.items()}
    giver, most = next(iter(ready.items()))
    assert GAME.board(g, "p1")["cards"][mine[0]]["gives"] == ready
    C.make(g, ("ability", mine[0], theirs))
    if len(ready) > 1:
        assert GAME.board(g, "p1")["ask"]["gives"] == ready and set(g.asked.options) == set(ready)
        C.make(g, ("pick", giver))
    assert g.asked.options == tuple(str(n) for n in range(most, 0, -1))
    C.make(g, ("pick", str(most)))
    after = GAME.board(g, "p1")["cards"]
    assert after[theirs]["damage"] == 10 * most and "gives" not in after[mine[0]]


def test_who_is_seen_to_fall_at_a_question_is_knocked_out_whatever_is_answered():
    """A Pokémon with nothing left goes down before the counters of the same attack are put (2026-12-24), so nothing still open may save it."""
    rng, policy, fell = random.Random(5), Policy(), Counter()
    for one in sorted(DECKS):
        for other in sorted(DECKS):
            g = registry.build_match(rng.getrandbits(30), one, other, lambda s: None, lambda s: None).game
            while not g.over and g.turn < 40:
                for mid in down(g):
                    fell[g.asked.source or g.asked.prompt.split(":")[0]] += 1
                    for _ in range(4):
                        world = g.copied()
                        while not world.over and world.asked is not None and world.mon(mid) is not None:
                            C.make(world, rng.choice(C.moves(world)))
                        assert world.over or world.mon(mid) is None, (g.asked, mid)
                moves = options(g)
                C.make(g, moves[0] if len(moves) == 1 else policy.best(g, C.mover(g), moves) if rng.random() < 0.85 else rng.choice(moves))
    assert fell["Moonlight Shuriken"] and fell["Volt Cyclone"] and fell.total() > 50, fell


@pytest.mark.parametrize("seat", (0, 1))
def test_a_knock_out_is_told_once_and_before_the_counters_that_go_with_it(seat):
    g = position([("Dragapult ex", "RP")], [("Charizard ex", "RR", 150), ("Charmander", "R"), "Duskull"])
    front, told = g.seats[1].active.id, []
    for _ in range(9):
        move = next(m for m in PORT.legal(g, PORT.decision(g)) if g.asked is not None or m.label.startswith("Phantom Dive"))
        before = fork(g)
        assert PORT.apply(g, move).ok
        told.append([b["kind"] for b in GAME.beats(before, g, move, SEATS[seat]) if b["kind"] in ("damage", "ko", "prize")])
        board = GAME.board(g, SEATS[seat])
        assert board["cards"].get(front, {}).get("fallen", False) == (g.mon(front) is not None)
        if g.asked is None or g.asked.kind != "counter":
            break
    assert told == [["damage", "ko"], *[[]] * 5, ["prize"]]
