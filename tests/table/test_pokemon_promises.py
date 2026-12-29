"""What Pokémon promises at the table: what a plate says is what the attack does, a question is asked only where it matters and says what comes of it,
and nothing hidden is shown. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import json
import random
from collections import Counter

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.seeds import bot_rng
from src.ai.pokemon import registry
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT, SEATS
from src.ai.pokemon.think import options
from src.cards.pokemon.printed.cards import CARDS, dealt_cards
from src.cards.pokemon.printed.decks import DECKS
from src.engine import pokemon_core as C
from src.table.game import Setup
from src.table.games.pokemon import GAME, down
from src.table.match import UNSURE, Match
from tests.table.pokemon_position import attack, hand_card, name, pick, plate, position, seated

POKEMON = [c for c in CARDS.values() if c.kind == C.POKEMON]


def played(decks: tuple[str, str], seed: int, until: int = 60):
    """Every position of a match of two Regular bots."""
    g = C.new_game(*dealt_cards(decks, seed), seed)
    bots = [Bot(SEATS[i], "regular", random.Random(seed * 2 + i)) for i in (0, 1)]
    while (me := C.mover(g)) is not None and g.turn < until:
        yield g, me
        C.make(g, bots[me].move(g))


# --- What is hidden, and what is certain -------------------------------------------------------------------------------------------------

def test_nothing_hidden_is_shown():
    """Promise. And whatever is hidden is dealt anew, the seat sees the same and may do the same."""
    rng = random.Random(5)
    for one, other in (("Charizard", "Gardevoir"), ("Festival", "Miraidon")):
        g = registry.build_match(rng.getrandbits(30), one, other, lambda s: None, lambda s: None).game
        while (d := PORT.decision(g)) is not None:
            me, board, moves = SEATS.index(d.seat), json.dumps(GAME.board(g, d.seat)), PORT.legal(g, d)
            foe = g.seats[1 - me]
            hidden = [*foe.deck, *foe.prizes, *(c for c in foe.hand if c not in foe.seen), *g.seats[me].prizes, *([m.id for m in foe.mons()] if g.phase == "setup" else [])]
            assert not [c for c in hidden if f'"{c}"' in board]
            world = fork_for_seat(g, d.seat, PORT, bot_rng(1))
            assert PORT.view(world, d.seat) == PORT.view(g, d.seat) and [a.id for a in PORT.legal(world, d)] == [a.id for a in moves]
            before, move = fork(g), rng.choice(moves[:-1] if len(moves) > 1 and rng.random() < 0.9 else moves)
            assert PORT.apply(g, move).ok
            assert not [b for b in GAME.beats(before, g, move, SEATS[1 - me]) if b["kind"] in ("draw", "prize") and b["seat"] == "foe" and (b["names"] or b["arts"])]


def test_a_match_can_be_opened_again():
    """Hard named the Energy for Hail Blade in an order that the list, which names each set once, leaves out: five of eight matches against
    Chien-Pao could not be opened again after a restart (22nd)."""
    match, rng, unlisted = Match("m", Setup("pokemon", ("Gardevoir", "Chien-Pao"), 0, "regular", 1)), random.Random(1), 0

    class AnyOrder:
        def decide(self, g, d, port):
            nonlocal unlisted
            move = rng.choice(C.moves(g))
            unlisted += "|".join(move) not in {a.id for a in port.legal(g, d)}
            return PORT.action(g, SEATS.index(d.seat), move)

    match.bots = dict.fromkeys(match.bots, AnyOrder())
    while match.ended is None and unlisted < 3:
        if not match.foe_step():
            match.act(rng.choice([a for a in match.legal() if not a.disabled_reason]).id)
    assert unlisted and Match.replay("m", match.setup, match.log).board() == match.board()


def test_a_preview_never_calls_a_coin_sure():
    """Three coins fell alike, and the page said what was left (22nd)."""
    for seed in range(12):
        match = seated(position([("Applin", "GG")], ["Charizard ex"]), seed)
        blow = next(m for m in match.legal() if m.label.startswith("Tumbling Attack"))
        foe = match.board()["foe"]["active"]
        assert match.preview(blow.id)["board"]["cards"][foe]["hp_left"] == UNSURE


def test_a_card_that_nobody_has_seen_is_a_card_back_in_every_preview():
    """The preview of Phantom Dive put an Iono into the hand, face up, where the last Prize card would come: the player had looked through the deck, so in every deal
    the last one was the same (2026-12-29). The same goes for whatever comes out of a deck, a hand or the Prize cards, on either side."""
    g = position([("Dragapult ex", "RP")], [("Raikou", "", 110), "Raikou"], hand=["Iono"], prizes=(1, 6))
    g.seats[0].looked = True
    match = seated(g)
    after = match.preview(next(m.id for m in match.legal() if m.label.startswith("Phantom Dive")))
    assert after["board"]["you"]["hand"][1:] == [{**UNSURE, "new": True}] and not after["sure"]

    rng, drawn, looked = random.Random(3), 0, 0
    for decks in (("Dragapult", "Charizard"), ("Gardevoir", "Miraidon"), ("Chien-Pao", "Festival")):
        match = Match("m", Setup("pokemon", decks, 0, "regular", 11))
        for _ in range(120):
            if match.foe_step():
                continue
            if match.ended is not None:
                break
            was, moves = match.board(), [a for a in match.legal() if not a.disabled_reason]
            said = {a.id: match.preview(a.id) for a in moves}
            assert not [a.label for a in moves if {*said[a.id]["board"]["cards"]} - {*was["cards"], a.source, *a.targets}]
            assert was["you"]["prize_cards_known"] or not any(p["board"]["you"]["prize_cards_known"] for p in said.values())
            move = rng.choice([a for a in moves if a.kind != "end"] or moves)
            match.act(move.id)
            here = match.board()
            came = {*here["you"]["hand"]} - {*was["cards"], *move.targets}
            if came and move.kind != "end" and here["whose_turn"] == "you":
                drawn += 1
                assert not said[move.id]["sure"], move.label
            looked += here["you"]["prize_cards_known"] is not None
    assert drawn and looked


def test_the_second_pokemon_of_evolution_is_chosen_by_whoever_attacks():
    """Kirlia was pressed, the button said "Evolve Kirlia", and one of two Ralts evolved as well: to the table they were the same, and it answered for the player (2026-12-29)."""
    for bench in (["Kirlia", "Ralts", "Ralts"], ["Kirlia", "Ralts"]):
        match = seated(position([("Scream Tail", "P", 0, "Technical Machine: Evolution"), *bench], ["Dreepy", "Dreepy"], deck=("Gardevoir ex", "Kirlia", "Kirlia", *["Psychic Energy"] * 6)))
        match.act(next(m.id for m in match.legal() if m.label.startswith("Evolution")))
        match.act(next(m.id for m in match.legal() if m.label.startswith("Evolve Kirlia")))
        assert {m.kind for m in match.legal()} == {"pick", "stop"}
        match.act(next(m.id for m in match.legal() if m.kind == "stop"))
        board = match.board()
        assert sorted(board["cards"][mon]["name"] for mon in board["you"]["bench"]) == sorted(["Gardevoir ex", *bench[1:]])


def test_after_a_knock_out_the_next_one_is_dragged_to_the_front():
    """Each could only be pressed (22nd): what the page is told must begin at the Pokémon and end at the front."""
    match = seated(position(["Dusknoir", "Raikou", "Iron Hands ex"], ["Charizard ex"]))
    match.act(next(m.id for m in match.legal() if m.kind == "ability"))
    assert [(m.source, m.placement) for m in match.legal()] == [(mon, "active") for mon in match.board()["you"]["bench"]]


def test_the_table_can_be_drawn_while_nobody_stands_in_front():
    """Munkidori with a Darkness Energy, a Battle Cage in play and the other Active just fallen: its Ability tripped over the empty place, on
    the last page and before the next one was sent in (5 of 437 counted matches, 29th)."""
    for behind, prizes in ((["Raikou", "Iron Hands ex"], 6), ([], 1)):
        match = seated(position([("Dragapult ex", "RP"), ("Munkidori", "D", 30)], [("Raikou", "", 100), *behind], stadium="Battle Cage", prizes=(prizes, 6)))
        match.act(next(m.id for m in match.legal() if m.label.startswith("Phantom Dive")))
        assert match.board()["foe"]["active"] is None and not match.faults


# --- Attacks -----------------------------------------------------------------------------------------------------------------------------

def test_what_a_plate_says_is_what_the_attack_does():
    """Ghost Eye said nothing where it does 70, Cruel Arrow 0 where it had the Bench to go for, two blows as one, and Safeguard not at all (22nd
    to 24th). Every attack at a dozen Pokémon, with any damage, Tool and Stadium."""
    tools, stadiums = ([None, *(c.name for c in CARDS.values() if c.kind == kind)] for kind in (C.TOOL, C.STADIUM))
    for attacker in (c for c in POKEMON if c.attacks):
        rng, made = random.Random(attacker.name), 0
        hurt = lambda c: 10 * rng.randrange(0, c.hp // 10)
        for target in [CARDS["Mimikyu"], *rng.sample(POKEMON, 12)]:
            g = position([(attacker.name, "RRWWLLPPDDGG", hurt(attacker), rng.choice(tools)), "Ralts", ("Raikou", "", 40)],
                         [(target.name, rng.choice(["", "R", "DD", "PPP"]), hurt(target), rng.choice(tools)), *rng.choice([(), ("Pidgey", ("Dreepy", "", 30))])],
                         stadium=rng.choice(stadiums))
            for i, a in enumerate(g.attacks(g.seats[0].active)):
                if ("attack", str(i)) in C.moves(g):
                    holds(g, i, a, rng)
                    made += 1
        assert made, attacker.name


def holds(g: C.Game, i: int, a: C.Attack, rng: random.Random) -> None:
    """This attack made, with any answers, and what was seen of it against what the plate had said."""
    says, h, front = plate(g, 0, a.name), g.copied(), g.seats[1].active
    hp, harm, fell = g.left(front), Counter(), False
    for n in range(20):
        before, action = h.copied(), PORT.named(h, f"attack|{i}") if h.asked is None else rng.choice(PORT.legal(h, PORT.decision(h)))
        PORT.apply(h, action)
        for b in GAME.beats(before, h, action, SEATS[0]):
            if b["kind"] in ("damage", "counters"):
                harm[b["kind"] if b["on"] == front.id else "bench " + b["kind"]] += b["n"]
            fell |= b["kind"] == "ko" and b["on"] == front.id
        if h.over or h.mover != 0 or h.asked is not None and h.asked.seat != 0 or h.asked is None and n >= (1 if says.get("attacks_twice") else 0):
            break
    where, counters = f"{a.name} at {g.face(front).name}", says.get("counters", 0)
    times = 1 + ("attacks_twice" in says and not (fell and harm["damage"] == says["now"]))
    assert times * says["now"] <= harm["damage"] <= times * says["now_most"], where
    if a.name != "Genome Hacking":  # what it copies is chosen first
        assert harm["counters"] == counters and harm["bench counters"] <= says.get("bench_counters", 0), where
    if says["now"] + counters >= says["now_most"]:  # nothing is left to a choice or a coin
        assert says["knocks_out"] == fell, where
    else:
        assert fell <= (says["now_most"] >= hp) and says["knocks_out"] <= (says["now_most"] + counters >= hp), where
    if m := says.get("made_of"):
        assert (m["from"] + sum(x["n"] for x in m["adds"])) * (2 if m["doubled"] else 1) - m["resisted"] == says["now"], where
    assert (says["now_most"] + counters == 0 and bool(a.damage or a.amount or a.most)) == ("nothing" in says), where


@pytest.mark.parametrize("foe", ["Charizard ex", "Charmander"])  # the second is weak to it
def test_an_attack_that_asks_for_energy_says_what_it_comes_to_with_what_was_thrown(foe):
    """"Up to 180" stood there with one Energy of four thrown, where 240 could still come; and "120 damage so far" where it was 240 (24th)."""
    g = position([("Chien-Pao ex", "WW"), ("Baxcalibur", "WW")], [foe, "Pidgey"])
    whole, front = plate(g, 0, "Hail Blade")["now_most"], g.seats[1].active.id
    attack(g, "Hail Blade")
    for thrown in range(4):
        a, lay = plate(g, 0, "Hail Blade"), GAME.board(g, SEATS[0])["ask"]["lay"]
        assert (a["now"], a["now_most"], lay["harm"][0], g.asked.stop) == (whole * thrown // 4, whole, a["now"], f"Strike for {a['now']}")
        pick(g)
    assert g.asked is None and (g.mon(front) is None or g.mon(front).damage == whole)


def test_an_attack_says_why_it_cannot_or_does_nothing():
    """A Fire Energy showed as the Psychic one that is asked for; Energy given on the first turn was shown as an attack that is ready; and one was told to
    attack into Safeguard (22nd)."""
    a = plate(position([("Dreepy", "R")], ["Raikou"]), 0, "Petty Grudge")
    assert (a["missing"], a["paid"]) == (["Psychic"], False)
    a = plate(position([("Raikou", "")], ["Raikou"]), 0, "Electro Fall")
    assert a["missing"] == ["Lightning"] * 2
    first = position([("Pidgey", "R")], ["Raikou"], turn=1)
    assert plate(first, 0, "Gust")["paid"] and plate(first, 0, "Gust")["cannot"] and "cannot" not in plate(first, 1, "Electro Fall")
    a = plate(position([("Miraidon ex", "LLL")], ["Mimikyu"]), 0, "Photon Blaster")
    assert a["now"] == 0 and "Safeguard" in a["nothing"]
    assert "nothing" not in plate(position([("Raikou", "LLL")], ["Mimikyu"]), 0, "Electro Fall")


def test_counters_and_a_knock_out_are_told_once():
    """Theirs were told one by one, six steps for one attack (22nd); and who fell to the blow stood there until the last counter lay, and fell
    twice (24th)."""
    g = position([("Charizard ex", "RR", 150), ("Charmander", "R"), "Duskull"], [("Dragapult ex", "RP")])
    g.mover = 1
    match, front = seated(g), g.seats[0].active.id

    class Dives:
        def decide(self, g, d, port):
            return next(m for m in port.legal(g, d) if g.asked is not None or m.label.startswith("Phantom Dive"))

    match.bots = {"p2": Dives()}
    while match.bot_to_move and match.foe_step():
        pass
    told = [[b["kind"] for b in s.beats if b["kind"] in ("damage", "ko", "counters")] for s in match.steps if s.by == "foe"]
    assert [t for t in told if t] == [["damage", "ko"], ["counters"]]
    put = next(b for s in match.steps for b in s.beats if b["kind"] == "counters")
    assert put["n"] == 60 and not match.board()["cards"].get(front, {}).get("hp_left")


def test_who_is_seen_to_fall_at_a_question_is_knocked_out_whatever_is_answered():
    """Promise, since who has nothing left goes down before the counters of the same attack are put (24th)."""
    rng, policy, fell = random.Random(5), Policy(), 0
    for one in DECKS:
        for other in DECKS:
            g = registry.build_match(rng.getrandbits(30), one, other, lambda s: None, lambda s: None).game
            while not g.over and g.turn < 40:
                for mid in down(g):
                    fell += 1
                    world = g.copied()
                    while not world.over and world.asked is not None and world.mon(mid) is not None:
                        C.make(world, rng.choice(C.moves(world)))
                    assert world.over or world.mon(mid) is None, (g.asked, mid)
                moves = options(g)
                C.make(g, moves[0] if len(moves) == 1 else policy.best(g, C.mover(g), moves) if rng.random() < 0.85 else rng.choice(moves))
    assert fell


# --- Questions ---------------------------------------------------------------------------------------------------------------------------

def ends(g: C.Game, source: str, left: list[int]) -> set[str]:
    """How the table can lie once all of one card's questions are answered; ``left`` is how many answers are followed."""
    names = lambda cards: sorted(name(g, c) for c in cards)
    mon = lambda m: (names(m.cards), names(m.energy), m.tool and name(g, m.tool), m.damage, m.status, m.marks)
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


def test_no_question_is_asked_whose_every_answer_is_the_same():
    """Technical Machine takes two and there were two; Secret Box asked for a Stadium where there was one kind (24th)."""
    seen = Counter()
    for seed, decks in enumerate(zip(DECKS, [*DECKS][1:])):
        for g, _ in played(decks, seed):
            if (a := g.asked) is None or not a.source:
                continue
            only, first = GAME.only(g), None
            seen[only is None] += 1
            try:
                for move in C.moves(g) if only is None else ():
                    C.make(after := g.copied(), move)
                    if first is not None and ends(after, a.source, [60]) != first:
                        break
                    first = first or ends(after, a.source, [60])
                else:
                    assert only, (seed, a.prompt, a.options)
            except OverflowError:
                pass
    assert seen[True] and seen[False]


def test_what_is_worth_a_thought_is_asked():
    """Ruling: the game never chooses for you. Three can evolve and two may; the one kind of Basic left is worth two Prize cards on the Bench; how many
    cards is up to who plays."""
    three = position([("Mimikyu", "P", 0, "Technical Machine: Evolution"), "Ralts", "Ralts", "Charmander"], ["Miraidon ex"], deck=["Kirlia", "Kirlia", "Charmeleon"])
    attack(three, "Evolution")
    nest = position(["Mimikyu"], ["Miraidon ex"], hand=["Nest Ball"], deck=["Fezandipiti ex", "Iono"])
    C.make(nest, ("play", nest.seats[0].hand[0]))
    vessel = position(["Charmander"], ["Miraidon ex"], hand=["Earthen Vessel", "Iono"], deck=["Fire Energy", "Iono"])
    C.make(vessel, ("play", vessel.seats[0].hand[0]))
    for g in (three, nest, vessel):
        assert GAME.only(g) is None and g.asked.options and g.asked.stop


def test_the_last_basic_on_the_bench_does_not_begin_the_match():
    """27 December, two of three new players: with the last Basic Pokemon of the hand on the Bench the match began by itself. Nothing could be taken
    back, and where "Ready" had stood one of them pressed "End turn" and lost the first turn."""
    waited = 0
    for seed in range(12):
        match = Match("m", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
        while match.board()["phase"] == "setup" and (match.foe_step() or [a.id for a in match.legal()] != ["stop"]):
            if match.legal():
                match.act(match.legal()[0].id)
        if match.board()["phase"] == "setup":
            assert match.undo() is None and match.legal()[0].id != "stop"
            waited += 1
    assert waited


def test_nothing_of_the_setting_up_is_done_for_who_plays():
    """28 December, a new player with one Basic in the hand: "Go first" was pressed, and the Pokemon lay in front and it was turn 1."""
    alone = Counter()
    for seed in range(40):
        for g, me in played(("Dragapult", "Miraidon"), seed):
            if g.phase != "setup":
                break
            if g.asked is not None:
                assert GAME.only(g) is None
                alone[g.asked.kind] += len(C.moves(g)) == 1
    assert alone["opening"] and alone["opening_bench"]


def test_an_ability_that_is_over_stays_so_while_a_question_is_open():
    """27 December: Squawk and Seize is for the first turn, and stood there as if it could be used whenever another card asked something."""
    g = position(["Squawkabilly ex"], ["Miraidon ex"], hand=["Nest Ball"], deck=["Fezandipiti ex", "Iono"])
    front = g.seats[0].active.id
    before = GAME.board(g, SEATS[0])["cards"][front].get("ability_not")
    C.make(g, ("play", g.seats[0].hand[0]))
    assert g.asked is not None and before and GAME.board(g, SEATS[0])["cards"][front].get("ability_not") == before


def test_every_question_that_takes_cards_shows_them_and_takes_them():
    """"2 Miraidon ex / 1 Miraidon ex / None" stood as words over both Actives, and what one had marked first was not what the rules took (24th): whatever
    cards an answer takes, the page is told which they are and how many, and of those marked the rules take each."""
    seen = Counter()
    for seed, decks in enumerate((("Chien-Pao", "Miraidon"), ("Miraidon", "Chien-Pao"), ("Chien-Pao", "Festival"))):
        rng = random.Random(seed)
        for g, me in played(decks, seed):
            if (asked := g.asked) is None or GAME.only(g) is not None:
                continue
            board = GAME.board(g, SEATS[me])
            ask, lay, moves = board["ask"], board["ask"]["lay"] or {}, C.moves(g)
            if asked.kind == "attach" and asked.source not in ("Energy Switch", "Volt Cyclone"):  # their Energy stands on the table, and is touched there
                assert {board["cards"][c]["kind"] for c in lay["cards"]} == {"Energy"} and lay["many"] <= len(lay["cards"]), asked.source
                seen["attach"] += 1
            elif lay.get("counted"):
                [alike] = lay["of"].values()
                assert ask["where"] != "words" and len({board["cards"][c]["name"] for c in alike}) == 1 and lay["many"] == len(alike)
                assert {("pick", str(n)) for n in range(max(1, lay["least"]), lay["many"] + 1)} <= {(m[0], str(m[-1])) for m in moves}
                seen["counted"] += 1
            elif "of" in lay:
                left = {o: list(alike) for o, alike in lay["of"].items()}  # of cards alike the rules ask for one, always the first that is left
                every, after = [c for alike in left.values() for c in alike], g.copied()
                chosen = rng.sample(every, rng.randint(lay["least"], min(lay["many"], len(every))))
                for i, one in enumerate(chosen):
                    c = left[next(o for o, alike in lay["of"].items() if one in alike)].pop(0)
                    if after.asked is None or (after.asked.source, after.asked.kind) != (asked.source, asked.kind) or len(C.moves(after)) == 1 and ("pick", c) not in C.moves(after):
                        break  # only cards alike are left, and the rules take them without asking
                    assert ("pick", c) in C.moves(after), (seed, asked.source, chosen)
                    had = after.left(after.mon(c)) if "hits" in lay else 0
                    C.make(after, ("pick", c))
                    if "hits" in lay:
                        at = after.mon(c)
                        assert min(had, lay["hits"][c]) == had - (after.left(at) if at else 0)
                    elif "harm" in lay and i < lay["many"] - 1:
                        assert after.asked.stop == f"Strike for {lay['harm'][i + 1]}"
                    seen["marked"] += 1
    assert min(seen[k] for k in ("attach", "counted", "marked")) > 0, seen


def test_what_a_question_calls_final_is_what_undo_cannot_take_back():
    """One click is the whole answer where it can be taken back (24th), so the page has to know beforehand where it can."""
    rng, held = random.Random(0), Counter()
    for deck in ("Charizard", "Chien-Pao", "Miraidon"):
        match = Match("m", Setup("pokemon", (deck, "Dragapult"), 0, "regular", rng.getrandbits(20)))
        match.bots["p2"].decide = lambda g, d, port: rng.choice(port.legal(g, d))
        while not match.ended and len(match.moves) < 120:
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
    assert held[True] and held[False]


def test_an_ability_that_only_finds_something_costs_nothing():
    """Promise: a click never spends. One click uses such an Ability (24th), so nothing may leave the hand by it, not even where it answers itself."""
    seen = 0
    for seed, decks in enumerate((("Dragapult", "Miraidon"), ("Festival", "Chien-Pao"))):
        for g, me in played(decks, seed, 30):
            uses = [m for m in C.moves(g) if m[0] == "ability" and len(m) == 2] if g.asked is None else []
            told = GAME.board(g, SEATS[me])["cards"] if uses else {}
            for use in (m for m in uses if told[m[1]].get("ability_finds")):
                after, had = g.copied(), g.seats[me]
                C.make(after, use)
                now = after.seats[me]
                assert set(had.hand) <= set(now.hand) and now.discard == had.discard and [m.energy for m in now.mons()][:len(had.mons())] == [m.energy for m in had.mons()]
                seen += 1
    assert seen


def test_the_counters_that_stand_ready_are_those_that_go_over():
    """The page answers from whom and how many with the press on whom they are for, and had the wrong number (24th)."""
    for hurt, gives in (((60, 0, 0), {0: 3}), ((60, 10, 20), {0: 3, 1: 1, 2: 2}), ((0, 20, 20), {1: 2})):  # the last two are the same to the last point
        g = position([("Munkidori", "D", hurt[0]), ("Mimikyu", "", hurt[1]), ("Mimikyu", "", hurt[2])], ["Miraidon ex"])
        mine, theirs = [m.id for m in g.seats[0].mons()], g.seats[1].active.id
        ready = {mine[i]: n for i, n in gives.items()}
        giver, most = next(iter(ready.items()))
        assert GAME.board(g, "p1")["cards"][mine[0]]["gives"] == ready
        C.make(g, ("ability", mine[0], theirs))
        if len(ready) > 1:
            assert GAME.board(g, "p1")["ask"]["gives"] == ready
            pick(g, giver)
        pick(g, str(most))
        assert GAME.board(g, "p1")["cards"][theirs]["damage"] == 10 * most


def test_an_ability_that_attaches_says_which_card_of_the_hand():
    """A Water Energy let go on a Pokémon after the turn's own was used went back to the hand, though Super Cold could lay it there (24th)."""
    g = position(["Chien-Pao ex", "Baxcalibur"], ["Miraidon ex"], hand=("Iono", "Water Energy", "Fire Energy", "Water Energy"))
    bax, water = g.seats[0].bench[0].id, hand_card(g, "Water Energy")
    assert GAME.board(g, SEATS[0])["cards"][bax]["attaches"] == water
    g.seats[0].attached = True
    C.make(g, ("ability", bax, g.seats[0].active.id))
    assert g.seats[0].active.energy == [water]


# --- What the other side is told ---------------------------------------------------------------------------------------------------------

def test_every_hand_without_a_basic_is_shown_before_a_hand_is_dealt():
    """Hand, deal, hand, deal lay on each other as a match began (24th)."""
    shown = 0
    for seed in range(40):
        g = C.new_game(*dealt_cards(("Chien-Pao", "Festival"), seed), seed)
        C.make(g, ("pick", "first"))
        kinds = [b["do"] for b in g.beats]
        assert "mulligan" not in kinds[kinds.index("draw"):]
        shown += "mulligan" in kinds
    assert shown


def test_what_is_thrown_away_or_taken_says_what_asked_for_it():
    """Their long turn: cards went by and nobody could say what for (23rd)."""
    g, told = position(["Raikou"], ["Raikou"], hand=("Superior Energy Retrieval", "Iono", "Arven"), discard=("Water Energy",) * 3), set()
    move = next(m for m in C.moves(g) if m[0] == "play" and name(g, m[1]) == "Superior Energy Retrieval")
    while move:
        before, action = fork(g), PORT.action(g, 0, move)
        C.make(g, move)
        told |= {(b["kind"], b.get("asked_by")) for b in GAME.beats(before, g, action, SEATS[1]) if b["kind"] in ("discard", "recover")}
        move = g.asked and ("pick", g.asked.options[0])
    assert told == {(kind, "Superior Energy Retrieval") for kind in ("discard", "recover")}


# --- The deck across the table ------------------------------------------------------------------------------------------------------------

def test_hard_puts_a_deck_that_answers_yours_beside_it_where_nobody_has_chosen(tmp_path, monkeypatch):
    """Decided by the coordinator, 2026-12-29: one of the two best answers, by the toss, new for each match. What somebody has chosen stays, a rematch keeps the pairing,
    and Regular knows nothing of it. It holds for whoever opens a match, a visiting AI too."""
    from fastapi.testclient import TestClient

    from src.cards.pokemon.printed.decks import ANSWERS
    from src.server.main import app
    from src.table import store

    assert set(ANSWERS) == set(DECKS) and all(set(two) <= set(DECKS) - {deck} and len(set(two)) == 2 for deck, two in ANSWERS.items())
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    with TestClient(app) as site:
        served = next(g for g in site.get("/api/table/games").json()["games"] if g["id"] == "pokemon")["decks"]
        assert {d["id"]: tuple(d["answers"]) for d in served} == ANSWERS
        opened = lambda **ask: site.post("/api/table", json={"game": "pokemon", **ask}).json()
        foe = lambda **ask: opened(**ask)["decks"]["foe"]["id"]
        for deck, two in ANSWERS.items():
            assert {foe(deck=deck, level="hard", seed=seed) for seed in range(4)} == set(two)
        assert foe(deck="Charizard", foe_deck="Gardevoir", level="hard") == "Gardevoir"
        assert {foe(deck="Charizard", level="regular", seed=seed) for seed in range(4)} == {"Miraidon"}
        first = opened(deck="Dragapult", level="hard")
        assert site.post(f"/api/table/{first['id']}/again").json()["decks"] == first["decks"]
