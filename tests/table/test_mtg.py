"""Magic at the table: when a person is asked, what they are told, what stays hidden, and a visiting AI in the other chair."""
from __future__ import annotations

import itertools
import random
import re
from types import SimpleNamespace

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.mtg import advice
from src.ai.mtg.port import PORT
from src.cards.mtg import CARDS
from src.engine.priority import parse_optional_cost
from src.engine.steady import steady
from src.engine.types import EventType, Interceptor, InterceptorPriority, ZoneType
from src.table.game import Setup, table_game
from src.table.games._as_cast import as_cast
from src.table.guest import Guest, Seat
from src.table.ids import Counter, counted
from src.table.match import Match
from tests.table.mtg_table import Hitter, Passer, after, card, do, foe_moves, labels, may, names, side, table

SENTINEL = "Sentinel of the Nameless City"
FOREST = {"board": ["Forest"] * 3, "hand": [SENTINEL]}


# ---------------------------------------------------------------- when a person is asked

def test_your_own_spell_happens_by_itself_and_can_be_taken_back():
    match = after({"board": ["Mountain"] * 2, "hand": ["Hexing Squelcher"]}, {}, "Cast Hexing Squelcher")
    assert names(match, "you", "creatures") == ["Hexing Squelcher"] and match.board()["stack"] == []
    assert match.undo() is None and names(match, "you", "hand") == ["Hexing Squelcher"]


def test_you_are_asked_when_you_could_answer_and_only_then():
    match = table({"board": ["Island"] * 2, "hand": ["Negate", "It'll Quench Ya!"]}, FOREST, active="foe", bot=lambda: Passer([f"Cast {SENTINEL}"]))
    assert match.board()["ask"]["kind"] == "respond" and [i["name"] for i in match.board()["stack"]] == [SENTINEL]
    assert may(match, "Cast It'll Quench Ya!") and not may(match, "Cast Negate"), "it counters no creature spell"
    match = table({"board": ["Island"] * 2, "hand": ["Negate"]}, FOREST, active="foe", bot=lambda: Passer([f"Cast {SENTINEL}"]))
    assert match.board()["active"] == "you" and "cast" in [s.kind for s in match.steps], "their whole turn went by with nothing to ask"
    match = after({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Forest"]}, "Go on", active="foe")
    assert (match.board()["active"], match.board()["step"]) == ("foe", "end"), "and once more before their turn is over"


# 2026-12-29, a new player: seven lands open and a Jeskai Revelation in hand, and two spells of theirs went by without a question.
def test_a_spell_that_can_go_back_to_their_hand_is_one_you_could_answer():
    revelation = {"board": ["Island", "Mountain", "Plains"] * 3, "hand": ["Jeskai Revelation"]}
    match = table(revelation, {"board": ["Island"] * 5, "hand": ["Stock Up"], "library": ["Swamp"] * 9}, active="foe", bot=lambda: Passer(["Cast Stock Up"]))
    assert match.board()["ask"]["kind"] == "respond" and may(match, "Cast Jeskai Revelation on their Stock Up and them")


# 2026-12-29, the same player: one and the same card named its price in two orders, and wore the sign of a price that has changed.
def test_a_price_has_the_order_that_is_printed():
    own = card(table({"board": ["Island"], "hand": ["Jeskai Revelation"]}, {}), "Jeskai Revelation")
    assert (own["cost"], own.get("printed")) == ("{4}{U}{R}{W}", None)


# 2026-12-29, the same player: Mistrise Village was used, and nothing on the page said that it holds now.
def test_what_shelters_your_next_spell_stands_on_your_cards_until_it_is_cast():
    match = table({"board": ["Mistrise Village", "Island", "Mountain", "Mountain"], "hand": ["Hexing Squelcher", "Shock", "Island"]}, {})
    sheltered = lambda: {i for i in names(match, "you", "hand") if "can't be countered" in card(match, i).get("keywords", ())}
    assert sheltered() == set()
    do(match, "Mistrise Village: {U}")
    assert sheltered() == {"Hexing Squelcher", "Shock"}
    do(match, "Cast Hexing Squelcher")
    assert sheltered() == set()


# 2026-12-28, three players at once: while they were asked for their first hand the other side stood there with no card and 60 in its library.
def test_both_sides_hold_their_seven_before_either_is_asked_to_keep_them():
    decks = ("mono_red_netdeck", "azorius_simulacrum_netdeck")
    for first in range(4):  # whoever begins
        match = Match("first", Setup("mtg", decks, 0, "regular", first), table_game("mtg"))
        assert match.board()["ask"]["kind"] == "mulligan"
        assert [(s["hand_size"], s["library"]) for s in (side(match), side(match, "foe"))] == [(7, 53)] * 2


# 2026-12-22: with the last mana spent, or nothing left to play, the other side's turn began at once and nothing could be taken back.
def test_your_turn_ends_when_you_say_so():
    match = after({"board": ["Llanowar Elves", "Mountain"], "hand": ["Shock"]}, {}, "Attack them with Llanowar Elves", "Declare the attack", "Cast Shock on them")
    assert (match.board()["active"], match.board()["step"]) == ("you", "main2")
    assert match.undo() is None and names(match, "you", "hand") == ["Shock"]
    do(match, "End turn")
    assert match.board()["turn"] > 9


def test_a_land_that_asks_as_it_enters_does_not_wait_on_the_stack():
    match = after({"hand": ["Steam Vents"]}, {"board": ["Island"] * 2, "hand": ["Spell Snare"]}, "Play Steam Vents")
    assert match.board()["stack"] == [] and match.board()["ask"]["kind"] == "choice"
    do(match, "Steam Vents: Pay 2 life")
    assert (side(match)["life"], side(match)["mana"]["total"]) == (18, 1)


# 2026-12-22: the click lifted a card of the hand as if it were played, and nothing showed what was chosen.
def test_one_of_several_cards_is_chosen_by_a_click_and_let_go_by_another():
    match = after({"board": ["Mountain"] * 3, "hand": ["Tersa Lightshatter", "Shock", "Nova Hellkite"]}, {}, "Cast Tersa", "Choose your Shock")
    assert [match.board()["cards"][i]["name"] for i in match.board()["ask"]["picked"]] == ["Shock"]
    do(match, "Do not choose")
    assert match.board()["ask"]["picked"] == []


# ---------------------------------------------------------------- what a person is told

# BRIEF: a card's crash tells the player, skips that effect and goes on. In a test the same card raises.
def test_an_effect_that_trips_is_skipped_and_the_player_is_told_which_card(monkeypatch):
    match = table({"board": ["Mountain"] * 2 + ["Llanowar Elves"], "hand": ["Hexing Squelcher"]}, {})
    state = match.game.state
    elves = next(o for o in state.objects.values() if o.name == "Llanowar Elves")
    state.interceptors["broken"] = Interceptor(id="broken", source=elves.id, controller=match.you, priority=InterceptorPriority.REACT, duration="forever",
                                               filter=lambda event, state: event.type == EventType.CAST, handler=lambda event, state: 1 / 0)
    with pytest.raises(ZeroDivisionError):
        do(match, "Cast Hexing Squelcher")
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    do(match, "Cast Hexing Squelcher")
    told, = [s.label for s in match.steps if s.kind == "fault"]
    assert "Llanowar Elves" in told and "Hexing Squelcher" in names(match, "you", "creatures")


# It said "happens" of a spell that was countered, and damage that was prevented.
def test_the_log_says_what_a_spell_did():
    match = after({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Sunspine Lynx"]}, "Cast Lightning Helix on them")
    assert match.steps[-1].label == "Lightning Helix: 3 damage to them", "and no life: the Lynx forbids it"
    match = after({"board": ["Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Mountain", "Hired Claw"], "hand": ["Shock"]}, "Cast Lightning Helix on their Hired Claw",
                  bot=lambda: Passer(["Cast Shock on their Hired Claw"]))
    assert match.steps[-1].label == "Lightning Helix: nothing left to aim at"


# "Choose Llanowar Elves: Llanowar Elves into your hand" stood twice in the record. And a choice after which their turn went on
# carried the board of where it all ended: the record went to the next turn and back, and told an exile twice.
def test_a_choice_is_told_once_and_in_its_turn():
    match = after({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm"], "library": ["Llanowar Elves", "Badgermole Cub"] * 5}, {}, "Cast Nature's Rhythm with X = 2",
                  "Choose your Llanowar Elves")
    told, = [s.label for s in match.steps if "Llanowar Elves" in s.label]
    assert told.count("Llanowar Elves") == 1
    match = after({"board": ["Island", "Plains", "Island"], "hand": ["Aang's Iceberg"]}, {"board": ["Badgermole Cub", "Llanowar Elves"]}, "Cast Aang's Iceberg",
                  "Choose their Badgermole Cub", active="foe", bot=Hitter)
    turns = [s.board["turn"] for s in match.steps]
    there = [any(s.board["cards"][i]["name"] == "Badgermole Cub" for i in s.board["foe"]["creatures"]) for s in match.steps]
    assert turns == sorted(turns) and turns[-1] > turns[0] and "exiled" in match.steps[there.index(False)].label


# A player, 2026-12-28: Formidable Speaker says "reveal it", and the record said twice "chooses a card". What was shown is known, and lies face up in their hand.
def test_a_card_that_is_shown_is_named():
    match = table({}, {"board": ["Forest"] * 3, "hand": ["Formidable Speaker", "Shock"], "library": ["Mountain", "Bear Cub"] * 5}, active="foe",
                  bot=lambda: Passer(["Cast Formidable Speaker", "Choose a card", "Choose a card"]))
    said = " / ".join(s.label for s in match.steps)
    assert "Shock discarded" in said and "Bear Cub from the library into the hand" in said, said
    board = match.board()
    assert ["Bear Cub"] == [board["cards"][i]["name"] for i in board["foe"]["hand"]]


# A player, 2026-12-28: "Look at the top four cards", and three lay there.
def test_what_is_looked_at_and_not_to_be_had_is_shown_too():
    board = after({"board": [("Vivien Reid", {"counters": {"loyalty": 5}})], "library": ["Shock", "Forest", "Bear Cub", "Shock"] * 3}, {}, "Vivien Reid: +1").board()
    assert [board["cards"][i]["name"] for i in board["ask"]["seen"]] == ["Shock", "Shock"] and len(board["ask"]["options"]) == 2


# Reported 2026-12-24: the box asked where Promising Vein goes, and showed the Greenshell.
def test_a_question_says_which_card_it_is_about():
    board = after({"board": ["Forest"] * 6, "hand": ["Fecund Greenshell"], "library": ["Promising Vein"] * 8}, {}, "Cast Fecund Greenshell").board()
    assert board["cards"][board["ask"]["about"]]["name"] == "Promising Vein"


# Reported 2026-12-24: the X of a Nature's Rhythm that waited for an answer stood nowhere; nor did a kicker.
def test_a_spell_on_the_stack_says_all_that_was_chosen_as_it_was_cast():
    match = after({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm"], "library": ["Bear Cub", "Forest"]}, {}, "Cast Nature's Rhythm with X = 2")
    item = next(s.board["stack"][0] for s in match.steps if s.kind == "cast")
    assert item["x"] == 2 and "mana value 2 or less" in item["text"]
    offers = [c for c in CARDS.values() if parse_optional_cost(c.text) is not None]
    for spell in offers:
        paid, not_paid = (as_cast(spell.text, None, was) for was in (True, False))
        assert paid != not_paid and not re.search(r"[Kk]ick|\bif (evidence|this spell)|you may pay|instead", paid + not_paid, re.I), spell.name
    for spell in CARDS.values():
        assert "{X}" not in (spell.mana_cost or "") or not re.search(r"(?<!\{)\bX\b", as_cast(spell.text, 3)), spell.name


# 2026-12-24: held over the table, a card that could be warped or cast whole showed neither what it taps nor where it will stand.
def test_the_second_way_to_cast_a_card_has_a_place_beside_it():
    for lands, places in ((6, {None, "use:warp"}), (3, {None})):
        match = table({"board": ["Forest"] * lands, "hand": ["Mightform Harmonizer"]}, {})
        assert {m.placement for m in match.legal() if m.label.startswith("Cast")} == places


# ---------------------------------------------------------------- what stays hidden

def test_cards_exiled_face_down_are_a_number_and_a_preview_keeps_them_so():
    match = after({"board": ["Swamp"] * 6, "hand": ["Doomsday Excruciator"], "library": ["Swamp"] * 9}, {"library": ["Shock", "Mountain"] * 6}, "Cast Doomsday Excruciator")
    for board in (match.board(), match.preview("go:end")["board"]):     # a copy dealt anew put other cards there, face up
        assert [(board[who]["exile"], board[who]["exile_face_down"]) for who in ("you", "foe")] == [([], 3), ([], 6)]
    assert not any(name in s.label for s in match.steps for name in ("Swamp", "Shock", "Mountain")), "the record named them (2026-12-22)"


# A Map had read the top card of the library, and the move could be taken back.
def test_what_turned_a_card_up_cannot_be_undone():
    match = after({"board": ["Forest"] * 4, "hand": [SENTINEL], "library": ["Shock"] * 9}, {}, f"Cast {SENTINEL}")
    assert match.undo_refusal is None
    do(match, "Map")
    assert may(match, "Map: Leave Shock on top") and match.undo_refusal is not None


# 2026-12-22: in a deal of the other hand only the card that truly lay there could do what it does from a hand, and to list its moves
# counted an id, which the next token's handle then told.
def test_what_a_card_does_from_the_other_hand_does_not_say_that_it_lies_there():
    harvester = "Harvester of Misery"
    match = table({"board": ["Mountain", "Grizzly Bears"]}, {"board": ["Swamp"] * 4, "hand": [harvester, "Island"], "library": ["Island"] * 4 + [harvester] * 3}, guest=True)
    game, twin = match.game, fork(match.game)
    foe, state = next(s for s in match.seats if s != match.guest), twin.state
    hand, library = state.zones[f"hand_{foe}"].objects, state.zones[f"library_{foe}"].objects
    n = next(i for i, o in enumerate(hand) if state.objects[o].name == harvester)
    hand[n], library[0] = library[0], hand[n]
    state.objects[hand[n]].zone, state.objects[library[0]].zone = ZoneType.HAND, ZoneType.LIBRARY
    state.objects[library[0]].state.activated_abilities = []
    assert match.board(game, match.guest) == match.board(twin, match.guest), "the two look the same to the guest"

    def told(real) -> tuple[list, int]:
        dealt, counter = [], Counter()
        for seed in range(10):
            world = fork_for_seat(real, match.guest, match.rules.port, random.Random(seed))
            world.priority_system.priority_player = foe
            dealt.append(sorted(a.source_id for a in world.priority_system.get_legal_actions(foe) if (a.ability_id or "").startswith("activated")))
        world = fork(real)
        world.priority_system._zone_abilities, world.priority_system.priority_player = {}, foe
        with counted(counter):
            world.priority_system.get_legal_actions(foe)
        return dealt, counter.n
    assert told(game) == told(twin) and any(told(game)[0])


# What was worked out for one listing stayed in a match that was copied meanwhile: spells could be cast there without the mana from
# then on, and the match could not be loaded again.
def test_a_copy_made_while_the_moves_are_listed_does_not_take_the_answers_along():
    game = table({"board": ["Forest"], "hand": ["Llanowar Elves"]}, {}).game

    def may_cast(game) -> bool:
        return any(a.label.startswith("Cast Llanowar Elves") for a in PORT.legal(game, PORT.decision(game)))
    with steady(game.state):
        assert may_cast(game)
        copy = fork(game)
        next(o for o in copy.state.objects.values() if o.name == "Forest" and o.zone == ZoneType.BATTLEFIELD).state.tapped = True
        assert may_cast(game) and not may_cast(copy)


# ---------------------------------------------------------------- a visiting AI (GUESTS.md; the bugs are of 2026-12-22, its first matches)

def chair(you: dict, foe: dict, **how) -> Seat:
    return Seat(table(you, foe, guest=True, **how), Guest("BCDF-2345"))


# It stopped after every spell that they could have answered: "your turn ended before ...".
def test_a_guests_line_goes_on_when_they_only_let_it_happen():
    armed = {"board": ["Island"] * 2, "hand": ["It'll Quench Ya!"], "life": 9}
    seat = chair({"board": ["Mountain", "Mountain", "Hired Claw"], "hand": ["Shock", "Burst Lightning"]}, armed)
    line = ["Cast Shock on them", "Cast Burst Lightning on them", "End turn"]
    assert seat.make(line) == (line[:1], None)
    for made in line[1:]:
        foe_moves(seat.match)
        assert seat.answered() == ([made], None)
    assert seat.match.board(seat=seat.seat)["foe"]["life"] == 5
    seat = chair({"board": ["Mountain"], "hand": ["Shock"]}, armed, bot=lambda: Passer(["Cast It'll Quench Ya!"]))
    seat.make(["Cast Shock on them", "End turn"])
    foe_moves(seat.match)
    played, stopped = seat.answered()
    assert played == [] and "they answered" in stopped and seat.mine, "and waits when they answer it"


# Its lines ended before the attack, and at a block there was one and nothing to compare.
def test_a_guest_is_told_whole_turns_that_differ():
    rules = table_game("mtg")

    def offered(match) -> list[tuple[str, ...]]:
        lines = rules.lines(match.game, match.guest, "mono_red_netdeck", 1.0, 1)
        assert all(rules.play_line(fork(match.game), match.guest, line) for line in lines)
        return [tuple(a.id.split(":")[0] for a in line) for line in lines]
    turn = offered(table({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Hexing Squelcher"]}, {}, guest=True))
    assert turn[0][-1] == "go" and {"send", "cast"} <= set(turn[0]), "Hard's own turn with its attack, to its end"
    assert any("send" not in line for line in turn) and any("cast" not in line for line in turn)
    block = offered(table({"board": ["Hexing Squelcher"]}, {"board": ["Hired Claw"]}, guest=True, active="foe", bot=Hitter))
    assert sorted(block) == [("go",), ("guard", "go")]
    hand = rules.deal(Setup("mtg", ("mono_red_netdeck",) * 2, None, "hard", 1, guest=0))
    assert len(rules.lines(hand.game, hand.seats[0], "mono_red_netdeck", 1.0, 1)) == 2, "keep it, or not"


# The settings of the table and the lands tapped by hand counted as moves; and after "that turned something up: look again" "End turn"
# was all it could do: 21 calls of 644.
def test_a_guest_is_not_asked_only_to_end_its_turn():
    assert not chair({"board": ["Mountain"], "library": ["Nova Hellkite"] * 9}, {}, at="main2").worth_thinking()
    seat = chair({"board": ["Island"] * 5, "hand": ["Quantum Riddler"], "library": ["Ugin, Eye of the Storms"] * 9}, {})
    played, stopped = seat.make(["Cast Quantum Riddler", "End turn"])
    assert played[-1] == "End turn" and stopped is None and not seat.mine


# The bot's choice was spelled as cards to pick, and one that was picked already cannot be picked again. And where Hard did nothing
# more and let a card go at the end of its turn, nothing at all was told.
def test_a_guest_is_told_a_line_wherever_it_stands():
    match = table({"board": ["Island"] * 2 + ["Swamp"], "hand": ["Stock Up"], "library": ["Harvester of Misery", "Island"] * 6}, {}, guest=True)
    do(match, "Cast Stock Up")
    first = match.rules.lines(match.game, match.guest, "", 1.0, 1)[0]
    for move in first:
        assert match.rules.lines(match.game, match.guest, "", 1.0, 1)[0][-1].id == "done"
        assert match.act(move.id, match.guest) is None
    match = table({"board": ["Plains"] * 4 + [("Llanowar Elves", {"tapped": True})], "hand": ["Day of Judgment"] + ["Ugin, Eye of the Storms"] * 7}, {}, guest=True, at="main2")
    assert [[a.id for a in line] for line in match.rules.lines(match.game, match.guest, "", 1.0, 1)] == [["go:end"]]


# With twenty creatures a side the ways through a turn took nine seconds of the 2.4 they were given.
def test_no_other_way_is_looked_at_once_the_time_is_over(monkeypatch):
    now = itertools.count(0, 10)
    monkeypatch.setattr(advice, "time", SimpleNamespace(monotonic=lambda: next(now)))
    match = table({"board": ["Mountain"] * 2 + ["Hired Claw"], "hand": ["Hexing Squelcher"]}, {}, guest=True)
    assert len(advice.ways(match.game, match.guest, "mono_red_netdeck", 1.0, 1, 7)) == 1
