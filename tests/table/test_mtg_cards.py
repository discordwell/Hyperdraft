"""Magic's cards at the table: each does what it prints, and what a match showed that one did not."""
from __future__ import annotations

import random
import re
from typing import Iterator

import pytest

from src.ai.mtg import stops
from src.ai.mtg.port import PORT
from src.cards.mtg import CARDS
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.types import ZoneType
from tests.magic_printed import Body, Seen, Snapshot, never_shown, thing
from tests.table.mtg_table import Passer, after, card, do, labels, lay, may, names, side, table

WORDS = ("flying", "trample", "haste", "vigilance", "lifelink", "deathtouch", "menace", "indestructible", "double strike", "reach")
MINE = ["Llanowar Elves", "Hired Claw", "Sunspine Lynx", "Gene Pollinator", "Leonin Skyhunter"]
THEIRS = ["Bear Cub", "Seam Rip", "Leonin Skyhunter", "Nova Hellkite", "Soul-Guide Lantern"]


BASICS = {"W": "Plains", "U": "Island", "B": "Swamp", "R": "Mountain", "G": "Forest"}
BEGUN = {"Vivien Reid": {"loyalty": 9}, "Ugin, Eye of the Storms": {"loyalty": 12}, "Earthbender Ascension": {"quest": 3}}


def printed(name: str) -> str:
    """Its text, without the words of a target, of a permission and of what another card does."""
    return re.sub(r"or creature with flying|as though it didn't have defender|it deals that much damage plus 2 instead", "", CARDS[name].text)


def seen(game) -> Seen:
    state = game.state
    bodies, came, things = {}, {}, {}
    for i, o in state.objects.items():
        things[i] = thing(o.zone.name.lower() if o.zone else "none", o.owner, o.state.damage, dict(o.state.counters))
        if o.zone == ZoneType.BATTLEFIELD:
            came[i] = o.entered_zone_at
            if is_creature(o, state):
                size = (get_power(o, state), get_toughness(o, state))
                was = o.characteristics
                bodies[i] = Body(size, (was.power or 0, was.toughness or 0), frozenset(w for w in WORDS if has_ability(o, w, state)))
    return Seen(Snapshot({p: s.life for p, s in state.players.items()}, {p: len(state.zones[f"hand_{p}"].objects) for p in state.players}, things), bodies, came)


def play(name: str, seed: int) -> Iterator[tuple[Seen, Seen]]:
    """Both sides move by chance for some thirty moves, who holds the card mostly with it; the moves in which it did something."""
    dice, card = random.Random(seed), CARDS[name]
    colours = re.findall("[WUBRG]", (card.mana_cost or "") + "".join(re.findall(r"{.*?}", card.text))) or "WUBRG"
    kinds = {t.name for t in card.characteristics.types}
    where = dice.choice(["hand", "hand", "hand", "graveyard"] if kinds & {"INSTANT", "SORCERY"} else ["hand", "hand", "board", "board", "graveyard"])
    you = {"life": dice.choice([20, 20, 4]), "hand": ["Abandon Attachments", "Forest", "Tersa Lightshatter"],
           "board": [BASICS[colours[k % len(colours)]] for k in range(12)] + dice.sample(MINE, 2),
           "graveyard": ["Combustion Technique"] * dice.choice([1, 3]) + ["Fabled Passage", "Bear Cub", "Shock", "Soul-Guide Lantern"], "library": ["Mountain", "Bear Cub", "Swamp", "Shock"] * 6}
    foe = {"hand": ["Abandon Attachments", "Nova Hellkite", "Shock"], "board": ["Steam Vents", "Rune-Scarred Demon"] + ["Mountain"] * 4 + dice.sample(THEIRS, 2), "graveyard": ["Shock", "Nova Hellkite"],
           "library": ["Mountain", "Bear Cub"] * 8}
    you[where] = [(name, {"counters": BEGUN.get(name, {})}), *you[where]]
    game, seat, _ = lay(you, foe, active=dice.choice(["you", "you", "you", "foe"]))
    state = game.state
    state.players[seat].speed = 3
    me = next(i for i, o in state.objects.items() if o.name == name and o.owner == seat and o.zone.name == {"board": "BATTLEFIELD"}.get(where, where.upper()))
    done, tried, now = set(), set(), seen(game)
    for _ in range(25):
        if (asks := PORT.decision(game)) is None or state.turn_number > 11:
            break
        moves = [a for a in PORT.legal(game, asks) if not a.disabled_reason]
        own = [a for a in moves if a.label not in done and (a.source == me or me in a.attackers or a.id.startswith("choose") or "Landfall" in card.text and a.label.startswith("Play "))]
        waits = game.stack.items[-1:]
        if not (own or waits or done.isdisjoint(tried)) and state.objects[me].zone in (ZoneType.GRAVEYARD, ZoneType.EXILE):
            break       # it has been played, and it is over
        if asks.seat == seat and asks.kind == "respond" and waits and waits[0].controller_id == seat:
            move = moves[0]     # what one has begun happens before the next
        elif asks.seat == seat:
            way = dice.choice(sorted({a.label.partition(" → ")[0] for a in own})) if own else ""
            move = dice.choice([a for a in own if a.label.startswith(way)]) if own and dice.random() < .9 else dice.choice(moves) if dice.random() < .7 else moves[0]
        else:
            move = moves[0] if dice.random() < .85 else dice.choice(moves)
        done.add(move.label)
        tried |= {a.label for a in own}
        told, turn = len(state.event_log), state.turn_number
        assert PORT.apply(game, move).ok, move.label
        last, now = now, seen(game)
        its = me in (move.source, *(i.source_id for i in waits)) or any(e.source == me for e in state.event_log[told:])
        if state.turn_number == turn and (its or last.table.objects[me].zone != now.table.objects[me].zone):
            yield last, now


# As printed, 2026-12-22: 106 cards read line by line, and 34 of what they print did not happen or happened otherwise.
@pytest.mark.parametrize("part", range(4))
def test_a_card_does_what_it_prints(part):
    assert never_shown(list(CARDS)[part::4], printed, play, 60) == []


# ---------------------------------------------------------------- what the class test cannot see: whom a card may be aimed at, what
# it counts, when it happens and what is asked. Each of these went otherwise in a match (as printed, 2026-12-22, unless it says more).

SANCTUARY, SENTINEL = "Soulstone Sanctuary", "Sentinel of the Nameless City"


# These read what the card is printed as: a land that had become a creature lived through all of them.
@pytest.mark.parametrize("spell", ["Day of Judgment", "Deadly Cover-Up", "Ultima", "Harvester of Misery"])
def test_what_sweeps_creatures_sweeps_a_land_that_is_one(spell):
    match = table({"board": ["Plains", "Swamp"] * 5 + [SANCTUARY], "hand": [spell]}, {})
    do(match, SANCTUARY), do(match, f"Cast {spell}")
    assert SANCTUARY not in names(match, "you", "creatures") or card(match, SANCTUARY)["toughness"] == 1


def test_a_land_that_is_a_creature_counts_as_one():
    match = after({"board": ["Forest"] * 4 + [SANCTUARY, "Ouroboroid"]}, {"board": ["Llanowar Elves"]}, SANCTUARY, f"Attack them with {SANCTUARY}", "Declare the attack")
    assert side(match, "foe")["life"] == 16, "Ouroboroid has made it grow since, and the attack goes on: a player of 29 December had to press twice"
    match = after({"board": ["Island"] * 7 + ["Plains", "Restless Anchorage"], "hand": ["Three Steps Ahead"]}, {}, "Restless Anchorage: {1}{W}{U}",
                  "Cast Three Steps Ahead on your Restless Anchorage")
    assert names(match, "you", "lands").count("Restless Anchorage") == 1 and names(match, "you", "creatures") == ["Restless Anchorage"], "copied"
    match = after({"board": ["Swamp"] * 7 + ["Forest", "Restless Cottage", SANCTUARY], "hand": ["Shoot the Sheriff"]}, {}, "Restless Cottage:", f"{SANCTUARY}:")
    assert [l for l in labels(match) if "Sheriff" in l] == ["Cast Shoot the Sheriff on your Restless Cottage"], "the Sanctuary is every type, a Rogue too"
    match = after({"board": ["Swamp"] * 7 + [SANCTUARY], "hand": ["Unholy Annex"]}, {}, "Cast Unholy Annex", f"{SANCTUARY}:", "End turn")
    assert (side(match)["life"], side(match, "foe")["life"]) == (22, 18), "and a Demon"


# The same player, the other way round: what has come to stand in the way since "Attack" was pressed is looked at before anybody runs into it.
def test_an_attack_that_was_confirmed_is_asked_again_only_when_it_has_got_worse():
    was, mine, theirs = [["cub", 2, 2, False, "p1"], ["elf", 1, 1, False, "p2"]], ["cub", 2, 2, False, "p1"], ["elf", 1, 1, False, "p2"]
    for now, goes_on in (([["cub", 4, 4, False, "p1"], theirs], True), ([mine], True), ([mine, ["elf", 1, 1, True, "p2"]], True), ([mine, theirs, ["new", 1, 1, False, "p1"]], True),
                         ([["cub", 2, 1, False, "p1"], theirs], False), ([theirs], False), ([mine, ["elf", 1, 2, False, "p2"]], False), ([mine, theirs, ["new", 1, 1, False, "p2"]], False)):
        assert stops.holds(was, now, "p1") == goes_on, now
    assert not stops.holds(None, was, "p1")


# Reported 2026-12-24: a Sanctuary that Badgermole Cub had made a creature had lost its {4}.
def test_a_land_that_is_a_creature_already_still_wakes_itself():
    match = after({"board": ["Forest"] * 6 + [SANCTUARY], "hand": ["Badgermole Cub"]}, {}, "Cast Badgermole Cub", f"Choose your {SANCTUARY}", f"{SANCTUARY}:")
    assert (card(match, SANCTUARY)["power"], card(match, SANCTUARY)["toughness"]) == (4, 4)


# Reported 2026-12-24: Demolition Field went off with one other land, its own mana paying for the second.
# Every ability costs what its card prints, and no more than that is needed.
def test_an_ability_costs_what_the_card_prints_and_what_taps_itself_for_it_pays_none_of_it():
    tried, theirs = 0, {"board": ["Steam Vents", "Llanowar Elves"], "graveyard": ["Shock"]}
    for name, printed_as in CARDS.items():
        for cost, rest in re.findall(r"^((?:\{\w+\})+)([^:\n(]*): (?!Level 3)", printed_as.text, re.M):
            if cost == "{T}" or name == "Hired Claw":
                continue
            signs = re.findall(r"\w+", cost)
            lands = [BASICS[s] for s in signs if s in BASICS] + ["Forest"] * sum(int(s) for s in signs if s.isdigit())
            for n in (len(lands) - 1, len(lands)):
                you = {"board": lands[:n], "hand": ["Forest"]}       # with nothing to do the turn would go by
                you["hand" if "Discard this" in rest else "board"].append((name, {"tapped": "{T}" not in rest}))
                offered = [l for l in labels(table(you, theirs)) if l.startswith(name) and (f": {cost}{rest}" in l or "{" not in l)]
                assert bool(offered) == (n == len(lands)), (name, cost, n)
            tried += 1
    assert tried > 15
    for lands in (2, 3):
        claw = table({"board": ["Mountain"] * lands + ["Hired Claw"], "hand": ["Shock"]}, {})
        assert not may(claw, "Hired Claw: {1}{R}"), "only once they have lost life"
        do(claw, "Cast Shock on them")
        assert may(claw, "Hired Claw: {1}{R}") == (lands == 3)


# The class test does not see whom a card may be aimed at: one it takes, and one it does not.
def test_a_card_is_aimed_only_at_what_it_prints():
    for spell, one, other in (("Spell Snare", "Bear Cub", "Sunspine Lynx"), ("Disdainful Stroke", "Ouroboroid", "Bear Cub")):
        for theirs in (one, other):
            match = table({"board": ["Island"] * 2, "hand": [spell]}, {"board": ["Forest", "Mountain"] * 2, "hand": [theirs]}, active="foe", bot=lambda: Passer([f"Cast {theirs}"]))
            assert may(match, f"Cast {spell}") == (theirs == one), (spell, theirs)
    match = table({"board": ["Swamp"], "hand": ["Requiting Hex"]}, {"board": ["Bear Cub", "Ouroboroid"]})
    assert any("Bear Cub" in l for l in labels(match)) and not any("Ouroboroid" in l for l in labels(match))
    match = after({"board": ["Plains"], "hand": ["Seam Rip"]}, {"board": ["Forest", "Bear Cub", "Ouroboroid", "Llanowar Elves"]}, "Cast Seam Rip")
    assert {l for l in labels(match) if l.startswith("Choose")} == {"Choose their Bear Cub", "Choose their Llanowar Elves"}


# Badgermole Cub's {G} for every creature tapped was counted, and not paid with; or a land too many was tapped.
def test_badgermole_cub_pays_with_the_mana_it_adds():
    match = table({"board": ["Forest"] * 3 + ["Spider Manifestation", "Llanowar Elves"] + ["Badgermole Cub"] * 2, "hand": ["Nature's Rhythm"]}, {})
    assert side(match)["mana"]["total"] == 9
    do(match, "Cast Nature's Rhythm with X = 7")
    assert side(after({"board": ["Llanowar Elves"] + ["Badgermole Cub"] * 2, "hand": ["Bear Cub"]}, {}, "Tap Llanowar Elves"))["pool"] == {"G": 3}, "and by hand"
    assert after({"board": ["Forest", "Llanowar Elves", "Badgermole Cub"], "hand": ["Bear Cub", "Llanowar Elves"]}, {}, "Cast Bear Cub", "Cast Llanowar Elves")


# Sentinel's Map and Cottage's Food came as blank artifacts. And a Map that had read the top card of the library could be taken back.
def test_the_tokens_every_set_makes_do_what_such_a_token_does():
    match = after({"board": ["Forest"] * 4, "hand": [SENTINEL], "library": ["Swamp"] * 9}, {}, f"Cast {SENTINEL}")
    assert match.undo_refusal is None
    do(match, "Map")
    assert names(match, "you", "hand") == ["Swamp"] and not names(match, "you", "others") and match.undo_refusal is not None
    match = after({"board": ["Overgrown Tomb"] * 6 + ["Restless Cottage"]}, {}, "Restless Cottage", "Attack them with Restless Cottage", "Declare the attack", "Food")
    assert side(match)["life"] == 23


# Returned to a hand, a Demon token stayed there as a card.
def test_a_token_that_leaves_the_battlefield_is_gone():
    match = after({"board": ["Unholy Annex", "Island"] + ["Swamp"] * 5, "hand": ["Boomerang Basics"]}, {}, "Unholy Annex:", "Cast Boomerang Basics on your Demon")
    assert not names(match, "you", "creatures") and "Demon" not in names(match, "you", "hand")


# The second door could be paid for again and again, a Demon each time; Ritual Chamber could not be cast from the hand; both doors
# acted when one was open; and the opening waited on the stack.
def test_a_room_is_its_open_doors():
    annex, swamps = {"hand": ["Unholy Annex"], "library": ["Swamp"] * 9}, ["Swamp"] * 8
    match = after({"board": swamps * 2, **annex}, {}, "Cast Ritual Chamber")
    assert names(match, "you", "creatures") == ["Demon"] and not any("Unlock Ritual Chamber" in l for l in labels(match)), "though there is mana for it"
    do(match, "Ritual Chamber: {2}{B}: Unlock Unholy Annex"), do(match, "End turn")
    assert (side(match)["life"], side(match, "foe")["life"], len(side(match)["hand"])) == (22, 18, 2)
    for door, end in (("Unholy Annex", (2, 18)), ("Ritual Chamber", (1, 20))):
        match = after({"board": swamps[:5], **annex}, {}, f"Cast {door}", "End turn")
        assert (len(side(match)["hand"]), side(match)["life"]) == end, f"only {door} does something"
        match = after({"board": swamps[:5], **annex}, {"board": ["Island"] * 2, "hand": ["Disdainful Stroke"]}, f"Cast {door}", bot=lambda: Passer(["Cast Disdainful Stroke"]))
        assert (names(match, "you", "graveyard") == ["Unholy Annex"]) == (door == "Ritual Chamber"), "its mana value is that of its door"
    match = after({"board": ["Unholy Annex", *swamps]}, {"board": ["Plains"] * 2, "hand": ["Get Lost"]}, "Unholy Annex:", bot=lambda: Passer(["Cast Get Lost"]))
    assert names(match, "you", "creatures") == ["Demon"], "it is open before anybody can answer"


# What was drawn, or found in the library, came without what it does: nobody could cast Coil and Catch, or discard Harvester of
# Misery; Ugin came without loyalty and died. And River Regent in play went on drawing three cards a turn.
def test_a_card_can_do_what_it_does_wherever_it_came_from():
    match = after({"board": ["Island"] * 7 + ["Swamp"] * 5, "hand": ["Stock Up"], "library": ["Marang River Regent", "Harvester of Misery"] * 5}, {"board": ["Grizzly Bears"]},
                  "Cast Stock Up", "Choose Marang River Regent", "Choose Harvester of Misery", "Done")
    assert may(match, "Marang River Regent: Coil and Catch") and may(match, "Harvester of Misery")
    do(match, "Cast Marang River Regent"), do(match, "Return nothing")
    assert not may(match, "Marang River Regent")
    match = after({"board": ["Island"] * 10, "hand": ["Stock Up"], "library": ["Ugin, Eye of the Storms"] + ["Island"] * 9}, {},
                  "Cast Stock Up", "Choose Ugin", "Choose Island", "Done", "Cast Ugin")
    assert card(match, "Ugin, Eye of the Storms")["loyalty"] == 7


# Until 2026-12-24 only a Qarsi Revenant that had died offered its renew: thrown away, milled or explored it lay there and did nothing.
def test_a_card_does_from_the_graveyard_what_it_says_whichever_way_it_came_there():
    revenant, lands = "Qarsi Revenant", ["Llanowar Elves"] + ["Swamp"] * 6 + ["Forest"] * 3
    thrown = after({"board": lands, "hand": ["Bitter Triumph", revenant]}, {"board": [SENTINEL]}, "Cast Bitter Triumph", "Bitter Triumph: discard a card", f"Choose your {revenant}")
    milled = after({"board": [*lands, "Icetill Explorer"], "hand": ["Forest"], "library": [revenant] * 4}, {}, "Play Forest")
    explored = after({"board": lands, "hand": [SENTINEL], "library": [revenant] * 4}, {}, f"Cast {SENTINEL}", f"Map on your {SENTINEL}", f"Map: Put {revenant} into your graveyard")
    for match in (thrown, milled, explored):
        assert may(match, f"{revenant} on")


# The match stopped: the shield of Mistrise Village or Hexing Squelcher read every item on the stack, and an ability has no card.
def test_a_spell_that_cant_be_countered_while_an_ability_waits():
    match = after({"board": ["Mountain"] * 3 + ["Artist's Talent", "Hexing Squelcher"], "hand": ["Shock", "Shock"]}, {},
                  "Stop after your own spells", "Cast Shock (1 of 2) on them", "Cast Shock on them")
    assert side(match, "foe")["life"] == 16
    match = after({"board": ["Mistrise Village", "Island", "Mountain"], "hand": ["Shock"]}, {"board": ["Plains", "Island"], "hand": ["No More Lies"]},
                  "Mistrise Village", "Cast Shock on them", bot=lambda: Passer(["Cast No More Lies on"]))
    assert side(match, "foe")["life"] == 18 and names(match, "you", "graveyard") == ["Shock"]


# Each step at the table is a copy of the game: after one the spell no longer knew its card, and Iroh's Demonstration did nothing.
def test_a_spell_with_modes_does_what_was_chosen_though_the_other_side_could_answer():
    match = table({"hand": ["Iroh's Demonstration"], "board": ["Mountain"] * 2}, {"hand": ["Shock"], "board": ["Mountain", "Quantum Riddler"]})
    do(match, next(l for l in labels(match) if l.startswith("Cast Iroh's Demonstration") and "Quantum Riddler" in l))
    assert card(match, "Quantum Riddler")["damage"] == 4


# Two Lightning Strikes on the stack: the one on top took the damage of the one under it for its own.
def test_a_spell_answered_with_another_of_its_name_deals_its_own_damage():
    match = after({"board": ["Mountain"] * 2, "hand": ["Lightning Strike"]}, {"board": ["Mountain"] * 2, "hand": ["Lightning Strike"]}, "Cast Lightning Strike on them",
                  bot=lambda: Passer(["Cast Lightning Strike on you"]))
    assert (side(match)["life"], side(match, "foe")["life"]) == (17, 17)


# Lightning Helix still gave three life, Jeskai Revelation its cards, its Monks and its life.
def test_a_spell_whose_targets_are_all_gone_does_nothing_at_all():
    match = after({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Mountain", "Hired Claw"], "hand": ["Shock"]},
                  "Cast Lightning Helix on their Hired Claw", bot=lambda: Passer(["Cast Shock on their Hired Claw"]))
    assert side(match)["life"] == 20 and names(match, "foe", "graveyard") == ["Hired Claw", "Shock"]
    match = after({"board": ["Island"] * 5 + ["Mountain", "Plains"], "hand": ["Jeskai Revelation"]}, {"board": ["Mountain", "Hired Claw"], "hand": ["Shock"]},
                  "Cast Jeskai Revelation on their Hired Claw and their Hired Claw", bot=lambda: Passer(["Cast Shock on their Hired Claw"]))
    assert (side(match)["life"], side(match)["hand_size"], side(match)["creatures"]) == (20, 0, [])


# It was an ability: nothing could counter it, and no "whenever you cast" saw it.
def test_coil_and_catch_is_a_spell():
    match = after({"board": ["Island"] * 4 + ["Artist's Talent"], "hand": ["Marang River Regent", "Shock"]}, {"board": ["Plains", "Island"], "hand": ["No More Lies"]},
                  "Marang River Regent: Coil and Catch", "Artist's Talent: Don't discard", bot=lambda: Passer(["Cast No More Lies on"]))
    assert names(match, "you", "exile") == ["Marang River Regent"] and names(match, "you", "hand") == ["Shock"]


# Seam Rip took Hexing Squelcher without the 2 life: what an entering card aims at was chosen as it happened. And three more in the
# library made it "ward 2 life and 2 life and 2 life".
def test_ward_is_asked_for_an_ability_too_and_counts_only_what_is_in_play():
    for answer, exiled, life in (("Pay 2 life", ["Hexing Squelcher"], 18), ("Don't pay", [], 20)):
        match = after({"board": ["Plains"], "hand": ["Seam Rip"]}, {"board": ["Hexing Squelcher"], "library": ["Hexing Squelcher"] * 3}, "Cast Seam Rip",
                      "Choose their Hexing Squelcher")
        assert card(match, "Hexing Squelcher")["ward"] == "2 life"
        do(match, f"Hexing Squelcher: {answer}")
        assert (names(match, "foe", "exile"), side(match)["life"]) == (exiled, life)


# The newest stayed, unasked: a second Gran-Gran sent the one that could have attacked to the graveyard.
def test_of_two_legends_with_one_name_the_player_keeps_the_one_they_choose():
    match = table({"board": ["Island", "Gran-Gran"], "hand": ["Gran-Gran"]}, {})
    ready = side(match)["creatures"]
    do(match, "Cast Gran-Gran"), do(match, "Choose your Gran-Gran (1 of 2)")
    assert side(match)["creatures"] == ready and may(match, "Attack them with Gran-Gran")


def test_what_comes_back_is_new():
    talent = "Stormchaser's Talent"
    match = after({"board": ["Island"] * 11, "hand": [talent, "Boomerang Basics"]}, {}, f"Cast {talent}", f"{talent}: {{3}}{{U}}", f"Cast Boomerang Basics on your {talent}",
                  f"Cast {talent}", f"{talent}: {{3}}{{U}}", "Choose your Boomerang Basics in the graveyard")
    assert "Boomerang Basics" in names(match, "you", "hand"), "a Class begins at its first level"
    match = after({"board": ["Island"] * 6 + ["Llanowar Elves", ("Ouroboroid", {"counters": {"+1/+1": 3}})], "hand": ["Marang River Regent"]}, {},
                  "Cast Marang River Regent", "Choose your Ouroboroid", "Done")
    assert card(match, "Ouroboroid")["power"] == 1, "its counters stay on the battlefield"


# Warp said nowhere that the creature leaves; and cast again from exile it did nothing as it entered.
def test_a_warped_creature_leaves_and_enters_anew():
    match = table({"board": ["Mountain"] * 5, "hand": ["Nova Hellkite"]}, {"board": ["Demon Wall"], "library": ["Island"] * 20})
    do(match, "Cast Nova Hellkite (warp"), do(match, "Choose their Demon Wall")
    assert card(match, "Nova Hellkite")["warped"] == "{2}{R}"
    do(match, "End turn")
    assert names(match, "you", "exile") == ["Nova Hellkite"]
    while match.board()["active"] == "foe":
        do(match, "Go on" if may(match, "Go on") else "No blocks")
    do(match, "Cast Nova Hellkite"), do(match, "Choose their Demon Wall")
    assert card(match, "Demon Wall")["damage"] == 1


def test_a_card_held_in_exile_comes_back_when_its_holder_goes():
    bat, foe = {"board": ["Swamp"] * 2, "hand": ["Deep-Cavern Bat"]}, {"board": ["Swamp"] * 5, "hand": ["Ouroboroid", "Harvester of Misery"]}
    match = after(bat, foe, "Cast Deep-Cavern Bat", "Choose their Ouroboroid", bot=lambda: Passer(["Cast Harvester"]))
    assert names(match, "foe", "exile") == ["Ouroboroid"] and card(match, "Ouroboroid")["held_by"] == "Deep-Cavern Bat", "and says who holds it (2026-12-24)"
    do(match, "End turn")
    assert names(match, "you", "graveyard") == ["Deep-Cavern Bat"] and names(match, "foe", "exile") == [], "-2/-2 killed it, which no spell or damage did"

    class Answers(Passer):
        """Answers the ability, and not the spell."""
        def decide(self, game, d, port):
            waits = any(getattr(i, "card_id", None) is None for i in game.stack.items)
            return super().decide(game, d, port) if waits or d.kind != "respond" else next(a for a in port.legal(game, d) if a.id == "pass")
    match = after(bat, {"board": ["Swamp"] * 2, "hand": ["Ouroboroid", "Shoot the Sheriff", "Forest"]}, "Cast Deep-Cavern Bat", bot=lambda: Answers(["Cast Shoot the Sheriff"]))
    assert names(match, "foe", "exile") == [] and names(match, "foe", "hand") == ["Forest", "Ouroboroid"], "a Bat that died first takes nothing, and the hand was seen"


def test_who_may_choose_is_asked_and_who_may_not_is_not():
    match = after({"board": ["Island"] * 2, "hand": ["Accumulate Wisdom"], "library": ["Forest", "Shock", "Plains", "Swamp"]}, {}, "Cast Accumulate Wisdom", "Choose your Plains")
    assert names(match, "you", "hand") == ["Plains"]
    match = after({"board": ["Swamp"] * 5, "hand": ["Insatiable Avarice"], "library": ["Negate"] * 9 + ["Ouroboroid"]}, {}, "Cast Insatiable Avarice on you: Search",
                  "Choose your Ouroboroid")
    assert side(match)["life"] == 17 and "Ouroboroid" in names(match, "you", "hand"), "first the search, then the draw"
    match = after({"board": ["Mountain"] * 2 + ["Demolition Field"], "library": ["Plains", "Swamp"] * 3}, {"board": ["Steam Vents"], "library": ["Island"] * 3},
                  "Demolition Field on their Steam Vents", "Choose your Plains", bot=lambda: Passer(["Choose a card"]))
    assert "Plains" in names(match, "you", "lands") and names(match, "foe", "lands") == ["Island"], "each finds a land"
    assert names(after({"board": ["Swamp"], "hand": ["Duress"]}, {"hand": ["Forest", "Ouroboroid"]}, "Cast Duress"), "foe", "hand") == ["Forest", "Ouroboroid"]
    for land in ("Watery Grave", "Multiversal Passage"):
        match = after({"hand": [land], "life": 1}, {}, f"Play {land}", *["Multiversal Passage: Swamp"] * (land == "Multiversal Passage"))
        assert match.board()["ask"]["kind"] == "main" and card(match, land)["tapped"], "nobody pays life they do not have"


# Reported 2026-12-24: a library with only Forests to fetch still opened, four times in a match.
def test_a_search_with_one_kind_to_find_takes_it():
    match = after({"board": ["Escape Tunnel"], "library": ["Forest", "Shock"] * 4}, {}, "Escape Tunnel: Search")
    assert names(match, "you", "lands") == ["Forest"] and match.board()["ask"]["kind"] == "main"
    match = after({"board": ["Escape Tunnel"], "library": ["Forest", "Swamp"] * 4}, {}, "Escape Tunnel: Search")
    assert may(match, "Choose your Forest") and may(match, "Choose your Swamp")


# Triggers happened at once, and nobody could answer them.
def test_an_ability_that_goes_off_waits_on_the_stack():
    monument = "Monument to Endurance"
    match = after({"board": ["Mountain"] * 3 + [monument], "hand": ["Tersa Lightshatter", "Shock"]}, {}, "Cast Tersa", "Choose your Shock")
    assert [s.kind for s in match.steps[-2:]] == ["trigger", "resolve"]
    match = after({"board": [monument], "hand": ["Shock"] + ["Mountain"] * 7}, {}, "End turn", "Choose your Shock", at="main2")
    assert (match.board()["active"], match.board()["step"]) == ("you", "cleanup"), "thrown away at the end of the turn, it happens in that turn"
    do(match, f"{monument}: Each opponent loses 3 life")
    assert side(match, "foe")["life"] == 17
    match = after({"board": ["Mountain"] * 7, "hand": ["Ugin, Eye of the Storms"]}, {"board": ["Llanowar Elves"]}, "Cast Ugin", "Choose their Llanowar Elves")
    assert [s.kind for s in match.steps[-3:]] == ["trigger", "resolve", "resolve"], "above Ugin, who is cast and not there yet"


def test_what_a_card_counts():
    match = after({"board": ["Island"] * 5, "hand": ["The Unagi of Kyoshi Island"]}, {"board": ["Island"] * 5, "hand": ["Quantum Riddler"]}, "Cast The Unagi of Kyoshi Island",
                  active="foe", at="draw", bot=lambda: Passer(["Cast Quantum Riddler"]))
    assert len(side(match)["hand"]) == 3, "the Unagi counts the cards they had drawn before it came"
    for buried in (6, 7):
        match = after({"board": ["Mountain", "Tersa Lightshatter"], "graveyard": ["Shock"] * buried}, {}, "Attack them with Tersa Lightshatter", "Declare the attack")
        assert any(s.kind == "trigger" for s in match.steps) == (buried == 7), "Tersa wants seven cards in the graveyard"
    match = after({"board": ["Hired Claw", "Hired Claw"]}, {}, "Attack with everything", "Declare the attack")
    assert side(match, "foe")["life"] == 16, "one attack with two Lizards goes off once for each Claw"
    match = after({"board": ["Island"] * 5, "hand": ["Quantum Riddler"]}, {}, "Cast Quantum Riddler")
    assert side(match)["hand_size"] == 2, "one for entering, and one more: the hand was empty"
    match = after({"board": ["Fecund Greenshell", "Sapling Nursery"], "hand": ["Forest"], "library": ["Swamp"] * 9}, {}, "Play Forest", "Fecund Greenshell: Onto the battlefield, tapped")
    assert names(match, "you", "lands").count("Swamp") == 1, "a token enters too"


def test_the_other_ways_to_pay():
    match = after({"board": ["Mountain"] * 6 + ["Tersa Lightshatter"], "graveyard": ["Burst Lightning"] * 7}, {}, "Attack them with Tersa Lightshatter", "Declare the attack")
    while match.board()["ask"]["kind"] != "main":
        do(match, "Go on")
    do(match, "Cast Burst Lightning (from exile, kicker {4}) on them")
    assert side(match, "foe")["life"] == 13, "kicked out of exile"
    match = after({"board": ["Forest"] * 4 + ["Ouroboroid", ("Badgermole Cub", {"sick": True})], "graveyard": ["Nature's Rhythm"], "library": ["Badgermole Cub"] * 5}, {},
                  "Cast Nature's Rhythm (harmonize, tapping a creature) with X = 1", "Choose your Badgermole Cub")
    assert {c["name"] for c in match.board()["cards"].values() if c.get("tapped")} >= {"Badgermole Cub"} and not card(match, "Ouroboroid").get("tapped")


# With an attacker sent, the fight the board shows was played out with the same refused answer five thousand times: every move took seconds.
def test_a_cost_that_only_creatures_can_pay_does_not_hold_up_the_board(caplog):
    match = after({"board": ["Island", "Aang's Iceberg", "Grizzly Bears", "Hired Claw", "Hexing Squelcher"]}, {}, "Attack them with Grizzly Bears", "Aang's Iceberg: Waterbend")
    assert match.board() and "iteration cap" not in caplog.text


def test_ultima_ends_the_turn():
    match = after({"board": ["Plains"] * 5, "hand": ["Ultima"] + ["Plains"] * 8}, {"board": ["Llanowar Elves"]}, "Cast Ultima")
    assert match.board()["step"] == "cleanup" and match.board()["ask"]["kind"] == "choice", "down to seven cards"


def test_escape_tunnel_lets_a_small_creature_through():
    match = table({"board": ["Escape Tunnel", "Llanowar Elves", "Demon Wall"]}, {"board": ["Demon Wall"]}, bot=lambda: Passer(["Demon Wall blocks"]))
    assert not may(match, "Escape Tunnel on your Demon Wall")
    do(match, "Escape Tunnel on your Llanowar Elves"), do(match, "Attack them with Llanowar Elves"), do(match, "Declare the attack")
    assert side(match, "foe")["life"] == 19


# Reported 2026-12-24: the Craterhoof that Nature's Rhythm found stood in the back row 0.6 s later, and nobody had seen its card.
def test_a_creature_nobody_cast_is_held_up_first():
    forest = {"board": ["Forest"] * 11 + ["Llanowar Elves"], "hand": ["Nature's Rhythm"], "library": ["Craterhoof Behemoth", "Shock"] * 3}
    match = table({}, forest, active="foe", bot=lambda: Passer(["Cast Nature's Rhythm with X = 8", "Choose a card"]))
    kinds = [s.kind for s in match.steps]
    shown = [(at, s.board["cards"][b["shows"]]["name"]) for at, s in enumerate(match.steps) for b in s.beats if b["kind"] == "comes"]
    assert [name for _, name in shown] == ["Craterhoof Behemoth"] and kinds[shown[0][0] + 1:][:2] == ["trigger", "resolve"]


# Reported 2026-12-24: the five things Jeskai Revelation does came within 0.9 s.
def test_each_part_of_a_spell_of_several_is_a_step_of_its_own():
    you, foe = {"board": ["Island"] * 5 + ["Mountain", "Plains"], "hand": ["Jeskai Revelation"]}, {"board": ["Llanowar Elves", "Grizzly Bears"]}
    match = after(you, foe, "Cast Jeskai Revelation on their Grizzly Bears and their Llanowar Elves")
    came = [[len(s.board["foe"]["creatures"]), len(s.board["you"]["creatures"]), s.board["you"]["hand_size"], s.board["you"]["life"]] for s in match.steps[2:]]
    assert came == [[0, 0, 0, 20], [0, 2, 0, 20], [0, 2, 2, 20], [0, 2, 2, 24]], "what it is aimed at, two Monks, two cards, 4 life"
    match = after(you, foe | {"life": 4}, "Cast Jeskai Revelation on their Grizzly Bears and them")
    assert [s.kind for s in match.steps[2:]] == ["resolve", "over"], "nothing goes on after the blow that wins"


# 2026-12-29: it killed the best creature on the table and was never held up to be read: the discard is chosen first, and no step named the card.
def test_a_spell_of_theirs_that_asks_for_something_first_is_named_once_it_is_cast():
    match = table({"board": [SENTINEL]}, {"board": ["Swamp"] * 2, "hand": ["Bitter Triumph", "Island"]}, bot=lambda: Passer(["Cast Bitter Triumph on"]), active="foe")
    cast = next(s for s in match.steps if s.board["stack"])
    assert cast.kind == "cast" and cast.board["cards"][cast.source]["name"] == "Bitter Triumph"
    assert [cast.board["cards"][t]["name"] for t in cast.targets] == [SENTINEL]
