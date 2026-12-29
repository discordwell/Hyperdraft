"""The draft's match at the table: a press does what it says and no more, one is asked where it matters, and what is shown is what comes."""
from __future__ import annotations

import random
import signal
from typing import Any

import pytest

from src.ai.core.fork import fork
from src.ai.draft import quick, registry
from src.ai.draft.port import HAND, PORT, SEATS, DraftGame, write
from src.cards.cube.decks import DECKS
from src.engine import draft_core as D
from src.table.games import _draft_board as view
from src.table.games.draft import GAME
from tests.draft.scene import Scene, Table


def they(t: Table, *move: Any) -> str:
    """The other side casts a card, attacks or passes; what you are asked then, or nothing."""
    kind, *cards = move
    g, ids = t.game.g, tuple(t.scene.id(n) for n in cards)
    PORT.do(t.game, next(m for m in D.moves(g) if m[0] == kind and (
        kind == "pass" or (m[1] == ids if kind == "attack" else m[1] == ids[0] and set(m[3]) == set(ids[1:])))))
    return asked(t)


def asked(t: Table) -> str:
    a = t.game.g.ask
    return a.window if a is not None and a.kind == "respond" and a.seat == 0 else ""


def lands(s: Scene, name: str) -> Scene:
    """Their lands are these."""
    for i in s.g.bf:
        if s.g.obj[i].ctl == 1 and s.g.obj[i].card.name == "Island":
            s.g.obj[i].card = D.card_named(name)
    return s


# ---------------------------------------------------------------- a press does what it says

# Legion Warboss makes a Goblin that must attack: the attack that had been pressed was refused, turn after turn.
def test_an_attack_goes_on_with_the_goblin_that_has_to_join_it():
    t = Table(Scene(mine=["Legion Warboss", "Attended Knight"], theirs=["Vorstclaw"], colours="RW"))
    t.do("send_all"), t.do("go:attack")
    assert {t.game.g.obj[i].card.name for i in t.game.g.att} == {"Legion Warboss", "Attended Knight", "Goblin"}


# A critic, 2026-12-24: "Attack with 1", on whom the counter goes, "Attack with 1"; "End turn", on whom, "No attack", "End turn".
@pytest.mark.parametrize("press, life, turns", [("go:attack", 18, 0), ("go:end", 20, 1)])
def test_what_was_pressed_goes_on_once_the_counter_lies(press, life, turns):
    t = Table(Scene(mine=["Luminarch Aspirant", "Soul Warden"], colours="W"))
    aspirant, turn = t.named("Luminarch Aspirant"), t.game.g.turn
    if press == "go:attack":
        t.do(f"send:{aspirant}")
    t.do(press)
    assert t.game.g.ask.kind == "target"
    t.do(write(("pick", aspirant)))
    assert (t.game.g.life[1], t.game.g.turn - turn, t.game.g.obj[aspirant].plus) == (life, turns, 1)


# ... and an attack to which they had an answer in between was pressed at another table: it is looked at again.
def test_an_attack_is_looked_at_again_where_they_did_something_in_between():
    t = Table(lands(Scene(mine=["Luminarch Aspirant", "Soul Warden"], their_hand=["Lightning Bolt"], their_lands=1, colours="W"), "Mountain"))
    aspirant, g = t.named("Luminarch Aspirant"), t.game.g
    t.do("send_all"), t.do("go:attack"), t.do(write(("pick", aspirant)))
    they(t, "cast", "Lightning Bolt", "Soul Warden")
    while g.ask.seat == 1:
        they(t, "pass")
    assert g.ask.kind == "attack" and not g.att and [lane["attacker"] for lane in t.fight["lanes"]] == [aspirant]


# "This card broke, so the move was taken back": who lay ready for the attack was given up, and they let it happen.
def test_who_was_sent_to_attack_may_leave_before_the_attack():
    t = Table(Scene(mine=["Mogg Fanatic", "Soul Warden", "Goblin Bombardment"], their_hand=["Into the Roil"], their_lands=2, colours="RW"))
    t.do("send_all"), t.do("Goblin Bombardment: Sacrifice a creature: 1 damage → them"), t.do(write(("pick", t.named("Mogg Fanatic"))))
    while t.game.g.ask.seat == 1:
        they(t, "pass")
    t.do("go:attack")
    assert t.game.g.att == [t.named("Soul Warden")]


# With three lands Mulldrifter let go over the table was evoked, and died, without a word; a second click on Mogg Fanatic shot
# itself; Travel Preparations out of the graveyard was cast at nobody (2026-12-23).
def test_nothing_is_spent_by_a_press_that_does_not_say_so():
    t = Table(Scene(hand=["Mulldrifter"], colours="U", lands=3))
    assert [a.placement for a in t.moves().values() if a.source == t.named("Mulldrifter") and a.disabled_reason is None] == ["use:evoke"]
    t = Table(Scene(mine=["Mogg Fanatic"], colours="R"))
    assert not any(a.source in a.targets for a in t.moves().values())
    t = Table(Scene(grave=["Travel Preparations"], mine=["Soul Warden"], colours="WG"))
    assert all("without a target" in a.label for a in t.moves().values() if a.source == t.named("Travel Preparations") and not a.targets)


# A click never brings what cannot be taken back: where a card turns up for it, by a draw or by chance, there is no way back.
def test_what_turned_up_a_card_is_not_to_be_taken_back():
    t = Table(Scene(mine=["Hypnotic Specter"], their_hand=["Island", "Swamp"], colours="B"))
    start = fork(t.game)
    t.do(f'send:{t.named("Hypnotic Specter")}')
    assert not GAME.shows(start, t.game, SEATS[0], None)
    t.do("go:attack")
    assert len(t.game.g.hand[1]) == 1 and GAME.shows(start, t.game, SEATS[0], None)
    for spell, theirs, shows in (("Banisher Priest", ["Vorstclaw", "Shambling Ghast"], False), ("Village Rites", [], True)):
        t = Table(Scene(hand=[spell], mine=["Attended Knight", "Soul Warden"], theirs=theirs, colours="WB"))
        t.do(next(m.id for m in t.moves().values() if m.source == t.named(spell)))
        assert {m.chance for m in t.moves().values() if m.targets} == {shows}, "and it is said beforehand (2026-12-24)"


# ---------------------------------------------------------------- one is asked where it matters

# A critic, 2026-12-24: "Viashino Pyromancer asks whether his 2 go to them or to me."
def test_no_question_has_an_answer_nobody_wants():
    s = Scene(hand=["Viashino Pyromancer"], colours="R").cast("Viashino Pyromancer")
    assert s.ask.kind == "main" and s.life == (20, 18)
    s = Scene(mine=["Ninja of the Deep Hours"])
    s.g.lib = (s.g.lib[0][:3], s.g.lib[1])
    assert s.attack("Ninja of the Deep Hours").ask.options == (True, False), "the library runs low: now one may not want to draw"
    s = Scene(hand=["Solemn Simulacrum"]).cast("Solemn Simulacrum")
    assert s.ask.kind == "main" and s.count("Plains") == 5, "one kind of land to find: it is found"
    kokusho = Scene(hand=["Gatekeeper of Malakir"], mine=["Kokusho, the Evening Star"], theirs=["Soul Warden"], colours="B")
    assert kokusho.cast("Gatekeeper of Malakir", kick=True).ask.options == ("p2", "p1"), "his death is something to want"


# A critic, 2026-12-24: whom the Prince sends away, and only behind that the other two; Verdurous Gearhulk asked four times;
# before, the second card of a scry was seen after the first had been settled.
def test_what_belongs_together_is_one_question():
    t = Table(Scene(hand=["Charming Prince"], mine=["Attended Knight"]))
    t.do("Cast Charming Prince")
    assert [bool(a.targets) for a in t.moves().values() if a.kind == "choose"] == [True, False, False]
    t = Table(Scene(hand=["Faerie Seer"], library=["Island", "Mulldrifter"]).cast("Faerie Seer"))
    while t.board["ask"]["prompt"] != "Scry":
        t.do(next(iter(t.moves())))
    assert len(t.board["you"]["top"]) == 2 and len(t.moves()) == 5
    t.do("Leave Mulldrifter, then Island on top")
    assert t.board["ask"]["kind"] == "main" and [t.board["cards"][i]["name"] for i in t.board["you"]["top"]] == ["Mulldrifter", "Island"]
    t = Table(Scene(hand=["Faithless Looting", "Fling", "Lightning Bolt", "Mogg Fanatic"], colours="R").cast("Faithless Looting"))
    fling, bolt = t.named("Fling"), t.named("Lightning Bolt")
    D.apply(t.game.g, ("pick", fling))
    assert t.board["ask"]["picked"] == [fling] and not t.board["you"]["graveyard"], "nothing is thrown away before all of it is chosen"
    D.apply(t.game.g, ("pick", bolt))
    assert t.board["you"]["graveyard"][:2] == [fling, bolt]


# The owner's game asked at every step of their turn for one Swords to Plowshares in hand.
def test_one_cheap_answer_does_not_stop_their_turn_at_every_step():
    t = Table(Scene(hand=["Swords to Plowshares"], theirs=["Attended Knight", "Vorstclaw"], their_hand=["Whirler Rogue"], their_lands=4, lands=1).their_turn())
    assert they(t, "cast", "Whirler Rogue") == they(t, "pass") == ""
    assert they(t, "attack", "Attended Knight", "Vorstclaw") == "attack"
    t.do('["pass"]')
    assert (asked(t), t.game.g.step, t.game.g.life[0]) == ("", "main2", 11), "nor again between the first strike and the rest"
    assert they(t, "pass") == "end"


@pytest.mark.parametrize("held, theirs, land, at", [
    ("Mana Leak", "Soul Warden", "Plains", ()),                                         # it can be countered
    ("Swords to Plowshares", "Doom Blade", "Swamp", ("Kor Skyfisher",)),                # it is aimed at yours
    ("Lightning Bolt", "Travel Preparations", "Forest", ("Attended Knight", "Elephant")),     # soon too big
])
def test_you_are_asked_where_waiting_would_cost_the_answer(held, theirs, land, at):
    s = Scene(hand=[held], mine=["Kor Skyfisher"], theirs=["Attended Knight", "Elephant"], their_hand=[theirs], their_lands=2, colours="WUR", lands=3)
    assert they(Table(lands(s, land).their_turn()), "cast", theirs, *at) == "stack"


# Spectral Sailor has flash, and the game went on from "they attack" to the blows without a word (2026-12-23).
def test_a_creature_with_flash_can_meet_their_attack():
    t = Table(Scene(hand=["Spectral Sailor"], theirs=["Healer's Hawk"], colours="U", lands=1).their_turn())
    assert they(t, "pass") == "" and they(t, "attack", "Healer's Hawk") == "attack"
    t.do("Cast Spectral Sailor")
    t.do(f'guard:{t.named("Spectral Sailor")}>{t.named("Healer\'s Hawk")}')


# Asked what to add to an attack that had won already (2026-12-24).
@pytest.mark.parametrize("life, asks", [(4, ""), (5, "blocks")])
def test_an_attack_that_wins_as_it_stands_goes_on_by_itself(life, asks):
    t = Table(Scene(hand=["Lightning Bolt"], mine=["Kor Skyfisher", "Attended Knight", "Elephant"], theirs=["Vorstclaw"], colours="WR", lands=3, their_life=life))
    t.do("send_all"), t.do("go:attack")
    PORT.do(t.game, ("block", ((t.scene.id("Vorstclaw"), t.scene.id("Elephant")),)))
    assert (asked(t), t.game.g.over) == (asks, None if asks else 0)


# A new player, 2026-12-28: Lotleth Troll and another blocked together, two Swamps stood open to regenerate him, and he was dead without a word:
# the table had thought they would hit the other one first.
def test_who_blocks_with_two_is_asked_before_either_of_them_is_hit():
    t = Table(Scene(mine=["Lotleth Troll", "Merfolk Branchwalker+1"], theirs=["Attended Knight"], colours="B", lands=2).their_turn())
    they(t, "pass"), they(t, "attack", "Attended Knight")
    for name in ("Lotleth Troll", "Merfolk Branchwalker"):
        t.do(f'guard:{t.named(name)}>{t.named("Attended Knight")}')
    t.do("go:block")
    assert asked(t) == "blocks"


# Two Islands and three Swamps: Looter il-Kor took a Swamp, and Gatekeeper of Malakir came in without its kicker.
def test_a_spell_is_paid_for_with_the_land_that_a_kicker_can_do_without():
    s = Scene(hand=["Looter il-Kor", "Gatekeeper of Malakir"], theirs=["Vorstclaw"], colours="UBUBB", lands=5)
    assert s.cast("Looter il-Kor").cast("Gatekeeper of Malakir", kick=True).count("Vorstclaw", 1) == 0


# ---------------------------------------------------------------- what is shown is what comes

# The promise of the table. Each attack and each block of some matches, as it was shown and as it went; on 2026-12-24 49 of 977
# were wrong. Two may be, where a choice nobody has made yet comes in between, but none about who dies.
def test_what_is_shown_of_a_fight_is_what_comes():
    from scripts.table.foretold import draft
    fights, wrong = 0, []
    for seed in range(1, 31):
        for shown, came in draft(seed, "quick"):
            fights += 1
            wrong += [(seed, shown.view, said)] if (said := shown.against(*came)) else []
    assert fights > 200 and [w for w in wrong if "killed" in w[2]] == [] and len(wrong) <= 2, wrong


# At 2 life a Goat before the attacker showed 2 life left; Blood Artist heard two deaths, and the match was lost (2026-12-24).
def test_a_block_shows_what_the_dead_will_say():
    t = Table(Scene(mine=["Selfless Spirit"], theirs=["Blood Artist", "Llanowar Elves"], colours="W", life=2), attacks="Llanowar Elves")
    t.do(f'guard:{t.named("Selfless Spirit")}>{t.named("Llanowar Elves")}')
    assert t.fight["result"]["you"] == 0
    # Perilous Myr's two damage are theirs to aim: who may fall of it has the sign, and your life the range.
    t = Table(Scene(mine=["Vorstclaw", "Llanowar Elves"], theirs=["Perilous Myr"], colours="G"), attacks="Perilous Myr")
    t.do(f'guard:{t.named("Vorstclaw")}>{t.named("Perilous Myr")}')
    result = t.fight["result"]
    assert result["maybe"] == [t.named("Llanowar Elves")] and result["between"] == {"you": [18, 20]}


# What is still open is a range and no promise: Luminarch Aspirant's counter stood on one creature before anybody had chosen it;
# an attack that could be blocked was a kill; and every arrow of a blow nobody could stop said "0-3" (2026-12-24).
def test_what_is_still_open_in_a_fight_is_shown_as_open():
    t = Table(Scene(mine=["Luminarch Aspirant", "Looter il-Kor"], colours="WU"))
    t.do("send_all")
    lane = next(x for x in t.fight["lanes"] if x["attacker"] == t.named("Looter il-Kor"))
    assert (lane["through"], lane["most"], t.fight["result"]["foe"]) == (1, 2, 17)
    t = Table(Scene(mine=["Vorstclaw"], theirs=["Attended Knight"], their_life=7, colours="G"))
    t.do(f'send:{t.named("Vorstclaw")}')
    assert t.fight["result"]["between"] == {"foe": [0, 7]} and t.fight["lanes"][0]["open"]
    t = Table(Scene(hand=["Island"], mine=["Smuggler's Copter", "Attended Knight", "Vorstclaw"], their_life=10, colours="WU"))
    t.do("Smuggler's Copter: Crew"), t.do(write(("pick", t.named("Attended Knight")))), t.do("send_all")
    assert all("most" not in lane for lane in t.fight["lanes"]) and t.fight["result"]["foe"] == 0 and "between" not in t.fight["result"]


# A player, 2026-12-28: "22-31" stood beside the life of an attacker that gains 9 however they block: the 22 was that of a match already won.
def test_the_life_of_a_match_that_is_won_is_no_part_of_what_may_be_left_to_you():
    s = Scene(hand=["Armadillo Cloak"], mine=["Vorstclaw"], theirs=["Restoration Angel"], their_life=9, colours="GW")
    t = Table(s.cast("Armadillo Cloak", "Vorstclaw"))
    t.do(f'send:{t.named("Vorstclaw")}')
    assert t.fight["result"]["you"] == 29 and t.fight["result"]["between"] == {"foe": [0, 4]}


# A player, 2026-12-27: Ragavan, who only goes away when the fight is over, came torn in two as one that dies of it.
def test_a_token_that_goes_away_after_the_fight_does_not_die_in_it():
    t = Table(Scene(theirs=["Kari Zev, Skyship Raider"], mine=["Llanowar Elves"], colours="G"), attacks="Kari Zev, Skyship Raider")
    assert len(t.fight["lanes"]) == 2 and not any(lane["dies"] for lane in t.fight["lanes"]) and t.fight["result"]["dies"] == []


# A player, 2026-12-27: while Restoration Angel asked whom to send out, the life that only the best answer leaves was promised.
def test_while_you_choose_the_life_you_will_have_is_as_open_as_the_choice():
    t = Table(Scene(hand=["Restoration Angel"], mine=["Reflector Mage"], theirs=["Vorstclaw"], colours="WU"), attacks="Vorstclaw")
    t.do("Cast Restoration Angel")
    assert t.game.g.ask.seat == 0 and t.fight["result"]["between"] == {"you": [13, 20]}


# A critic, 2026-12-24: on an attacker for whom she gave up three others stood 7, 0, 8, 0, 9.
def test_while_they_choose_whom_to_give_up_no_number_stands_for_how_the_fight_ends():
    t = Table(Scene(theirs=["Carrion Feeder", "Attended Knight"], mine=["Vorstclaw"]), attacks="Carrion Feeder")
    g, told = t.game.g, []
    for move in (("block", ()), ("act", t.scene.id("Carrion Feeder"), 0, ()), ("pick", t.scene.id("Attended Knight"))):
        D.apply(g, move)
        told.append(t.fight["lanes"][0]["through"])
    assert told == [1, None, 2]


# "No blocks" showed the life after the blows, the old one, and the new one again; the dead stood whole in their row, and on the
# last page too; five more struck a player who was at nought, down to -14 (2026-12-23 and 24).
def test_a_fight_is_told_blow_by_blow_and_ends_at_nought():
    s = Scene(mine=["Attended Knight"], theirs=["Healer's Hawk", "Vorstclaw", "Blade Splicer", "Grave Titan", "Elephant"], colours="W", life=8)
    t, knight = Table(s.their_turn("Healer's Hawk", "Vorstclaw", "Blade Splicer", "Grave Titan", "Elephant")), s.id("Attended Knight")
    t.do(f'guard:{knight}>{s.id("Elephant")}')
    told = t.do("go:block")
    lives = [h.board["you"]["life"] for h in told]
    assert lives[0] == 8 and lives == sorted(lives, reverse=True)
    blows = [h for h in told if h.kind == "damage"][-1].beats
    assert [[n for _, to, n in b["blows"] if to == SEATS[0]] for b in blows if any(to == SEATS[0] for _, to, _ in b["blows"])] == [[1], [1], [6, 7]]  # the smallest first, and with the one that is enough whoever is left
    assert [i for b in blows for i in b["falls"]] == [knight] and t.game.g.over == 1 and knight in t.board["you"]["graveyard"]


# A critic, 2026-12-24: a Ninja held over the one he comes in for showed the life Soul Warden gave, and not his own blow.
def test_a_ninja_held_over_the_one_he_comes_in_for_shows_the_end_of_his_fight():
    looked = 0
    for seed in range(1, 13):
        dice = random.Random(seed)
        g = D.new_game((registry.deck_list("UB"), registry.deck_list(dice.choice(sorted(DECKS)))), seed)
        g.log = None
        while g.over is None and g.turn < 20:
            for swap in [m for m in D.moves(g) if m[0] == "act" and g.obj[m[1]].card.acts[m[2]].swap] if g.ask.window == "blocks" and g.ask.seat == g.active == 0 else []:
                now = DraftGame(D.clone(g), (0,))
                then = fork(now)
                HAND.redeal(then, SEATS[0], random.Random(1))
                GAME.foresee(then, next(x for x in HAND.legal(now, HAND.decision(now)) if x.id == write(swap)), SEATS[0])
                shown, came, blows = GAME.board(then, SEATS[0])["combat"], D.clone(g), []
                came.quiet = 0      # they do not answer
                came.witness = lambda kind, _, facts, blows=blows: blows.extend(facts["strikes"]) if kind == "damage" else None
                D.apply(came, swap)
                while came.over is None and came.turn == g.turn and came.ask.kind != "main":
                    D.apply(came, D.PASS if came.ask.kind == "respond" else quick.move(came, dice))
                least, most = shown["result"].get("between", {}).get("foe", [shown["result"]["foe"]] * 2)
                hits = sum(n for by, to, n in blows if by == swap[1] and to == SEATS[1])
                assert next(lane for lane in shown["lanes"] if lane["attacker"] == swap[1])["through"] == hits, (seed, g.turn)
                assert least <= came.life[1] <= most and set(shown["result"]["dies"]) <= {i for i in g.bf if view.died(g, came, i)}, (seed, g.turn)
                looked += 1
            D.apply(g, quick.move(g, dice))
    assert looked > 25


# ---------------------------------------------------------------- what a card on the table says

# Banisher Priest's target was torn on the page with "It dies of this" (2026-12-24); and nobody saw who keeps it.
@pytest.mark.parametrize("spell, away", [("Banisher Priest", {"held_by": "Banisher Priest"}), ("Flickerwisp", {"returns": "end"}), ("Swords to Plowshares", {})])
def test_what_is_exiled_says_how_long(spell, away):
    t = Table(Scene(hand=[spell], theirs=["Vorstclaw"], colours="W"))
    it = t.named("Vorstclaw")
    t.do(next(m.id for m in t.moves().values() if m.source == t.named(spell)))
    while it not in t.board["foe"]["exile"]:
        t.do(next((m.id for m in t.moves().values() if it in m.targets), "pass"))
    assert {k: v for k, v in t.board["cards"][it].items() if k in ("held_by", "returns")} == away
    assert t.board["cards"][t.named(spell)].get("held", []) == [it] * (spell == "Banisher Priest")


# A Copter crewed in the turn it came stood there bright and would not attack; a tapped one offered its crew (2026-12-24).
def test_a_vehicle_that_came_this_turn_says_so_and_a_tapped_one_asks_for_no_crew():
    t = Table(Scene(hand=["Smuggler's Copter"], mine=["Attended Knight"]))
    t.do("Cast Smuggler's Copter")
    copter, crew = t.named("Smuggler's Copter"), "Smuggler's Copter: Crew"
    assert t.board["cards"][copter]["sick"] and any(m.label == crew for m in t.moves().values())
    t.game.g.obj[copter].tapped = True
    assert not any(m.label == crew for m in t.moves().values())


# Reported 2026-12-24 (in Magic): the X an answer hangs on, a kicker and a mode stood nowhere while the spell waited.
def test_a_spell_on_the_stack_says_all_that_was_chosen_as_it_was_cast():
    def cast(name: str, *at: str, **how: Any) -> str:
        s = Scene(hand=[name], their_hand=["Mana Leak"], their_lands=2, mine=["Attended Knight"], theirs=["Vorstclaw"], colours="WRUBG", lands=15)
        return Table(s.cast(name, *at, **how)).board["stack"][0]["text"]
    assert "deals 6 damage" in cast("Banefire", "them", x=6)
    for kick, n in ((False, 2), (True, 5)):
        assert cast("Vicious Offering", "Vorstclaw", kick=kick) == f"Target creature gets -{n}/-{n} until end of turn."
    assert "Knight" in cast("Selesnya Charm", mode=2) and "exile" not in cast("Selesnya Charm", mode=2).lower()


# 2026-12-23: Mana Leak could not be laid on their spell, which lies on the table as its card; and an ability did not say whom it is aimed at.
def test_what_waits_can_be_aimed_at_and_says_what_it_is_aimed_at():
    s = Scene(hand=["Mana Leak"], mine=["Kor Skyfisher"], theirs=["Goblin Bombardment", "Mogg Fanatic"], their_hand=["Soul Warden"], their_lands=1, colours="U")
    t, told = Table(lands(s, "Plains").their_turn()), []
    assert they(t, "cast", "Soul Warden") == "stack"
    assert [list(a.targets) for a in t.moves().values() if a.source == t.named("Mana Leak")] == [[t.board["stack"][0]["id"]]]
    t.do('["pass"]')
    t.game.g.witness = lambda kind, source, facts: told.append(view.happening(t.game, 0, kind, source, facts, t.board).label) if kind == "act" else None
    they(t, "act", "Goblin Bombardment", "Kor Skyfisher")
    D.apply(t.game.g, ("pick", t.named("Mogg Fanatic")))
    assert told == ["Goblin Bombardment: use its ability → your Kor Skyfisher"]


def test_a_creature_that_will_not_stand_up_again_says_so():     # Glorybringer, 2026-12-23
    t = Table(Scene(mine=["Glorybringer"], theirs=["Vorstclaw"], colours="R").attack("Glorybringer").pick("Vorstclaw"))
    assert "stays tapped" in t.board["cards"][t.named("Glorybringer")]["keywords"]


# Reported 2026-12-24 (in Magic, whose steps the draft shares): what a spell brought in stood there unread.
def test_a_creature_nobody_cast_is_held_up_before_it_stands_there():
    t = Table(Scene(hand=["Reanimate", "Phyrexian Rager"], grave=["Vorstclaw"], colours="B"))
    assert not any(h.beats for h in t.do("Cast Phyrexian Rager")), "it was read as a spell"
    told = t.do("Cast Reanimate → Vorstclaw in your graveyard")
    assert [b["shows"] for h in told for b in h.beats if b["kind"] == "comes"] == [t.named("Vorstclaw")]


# Reported 2026-12-28: while an attack would kill me, no block of mine showed that who I block would die; the next one, which saved me, showed both.
def test_a_block_shows_who_dies_of_it_though_the_attack_kills_all_the_same():
    s = Scene(mine=["Kor Skyfisher"], theirs=["Attended Knight", "Vorstclaw"], life=5)
    t = Table(s.their_turn("Attended Knight", "Vorstclaw"))
    knight, mine = t.named("Attended Knight"), t.named("Kor Skyfisher")
    t.do(next(m.id for m in t.moves().values() if m.source == mine and knight in m.targets))
    assert t.fight["result"]["you"] <= 0 and t.fight["result"]["dies"] == [knight]


# Reported 2026-12-28: Travel Preparations showed {1}{G} over the graveyard, and took {1}{W}.
def test_a_card_that_is_played_from_elsewhere_shows_what_it_costs_from_there():
    def shown(t: Table, name: str) -> tuple:
        card = t.board["cards"][t.named(name)]
        assert any(m.source == t.named(name) and m.disabled_reason is None for m in t.moves().values())
        return card["cost"], card["printed"]
    assert shown(Table(Scene(grave=["Travel Preparations"], mine=["Soul Warden"], colours="W", lands=2)), "Travel Preparations") == ("{1}{W}", "{1}{G}")
    s = Scene(mine=["Fallen Shinobi"], lands=0)
    s.g.obj[s.g.lib[1][0]].card = D.card_named("Attended Knight")
    assert shown(Table(s.attack("Fallen Shinobi")), "Attended Knight") == ("{0}", "{2}{W}")


# Reported by three players, 2026-12-28: the card won for a match was thrown away at the end of turn 1, and nothing had said so.
def test_the_board_says_how_many_cards_the_end_of_the_turn_takes():
    t = Table(Scene(hand=["Vorstclaw"] * 8 + ["Forest"], lands=0))
    assert t.board["you"]["throws"] == 2
    t.do(next(m.id for m in t.moves().values() if m.source == t.named("Forest")))
    assert t.board["you"]["throws"] == 1 and "throws" not in t.board["foe"]
    t.do("go:end")
    assert len(t.game.g.hand[0]) == 8 and t.game.g.ask.of == 1


# Reported by a player, 2026-12-29: Vicious Offering (−2/−2, or −5/−5 for a creature of yours) held over a 3/1 did not show that it dies: the second way asks which creature goes.
def test_a_way_that_asks_what_pays_for_it_is_looked_at_to_its_end():
    t = Table(Scene(hand=["Vicious Offering"], mine=["Soul Warden", "Typhoid Rats"], theirs=["Mist-Syndicate Naga"], colours="B"))
    naga, me = t.named("Mist-Syndicate Naga"), SEATS[0]
    ways = [m for m in t.moves().values() if m.source == t.named("Vicious Offering") and naga in m.targets]
    assert len(ways) == 2
    for way in ways:
        then = t.game.copied()
        then.g.quiet = 0
        GAME.foresee(then, way, me)
        board = GAME.board(then, me)
        assert board["foe"]["creatures"] == [], way.label
        assert (board["you"]["creatures"] == t.board["you"]["creatures"]) == (way.modes == (0,)), "with the second way one of yours goes, and nobody says which"


# Reported by a player, 2026-12-29: "8 → 9" beside the life, and at the end −3: they had four lands and an ability open that took the life, and nothing on the page said so.
def test_a_fight_names_what_on_their_table_can_still_change_it():
    def told(lands: int) -> list[str]:
        s = Scene(mine=["Vorstclaw"], theirs=["Jarad, Golgari Lich Lord", "Soul Warden", *["Swamp", "Forest"] * lands], life=8)
        t = Table(s.their_turn("Soul Warden"))
        return [t.board["cards"][i]["name"] for i in t.board["combat"]["result"].get("answers", [])]
    assert told(2) == ["Jarad, Golgari Lich Lord"] and told(0) == [], "what it costs has to be there"


# Reported by a player, 2026-12-29: the sign on a creature he had taken over said that it goes back when the turn ends "or when the card that holds it leaves", and not which.
def test_a_borrowed_creature_says_until_when():
    def lent(card: str, *at: str) -> Any:
        s = Scene(hand=[card], theirs=["Soul Warden"], colours="UR").cast(card, *at)
        t = Table(s if at else s.pick("Soul Warden"))
        return t.board["cards"][t.named("Soul Warden")].get("lent")
    assert lent("Claim the Firstborn", "Soul Warden") == "end" and lent("Sower of Temptation") == "Sower of Temptation"


# Met by a program that played real matches, 2026-12-29: once Keiga had died no board of that match could be drawn any more (KeyError: 'for good').
def test_a_creature_taken_for_good_is_yours_and_says_nothing_of_going_back():
    s = Scene(mine=["Keiga, the Tide Star"], hand=["Doom Blade"], theirs=["Soul Warden"], colours="B").cast("Doom Blade", "Keiga, the Tide Star")
    t = Table(s)
    taken = t.board["cards"][t.named("Soul Warden")]
    assert t.named("Soul Warden") in t.board["you"]["creatures"] and "lent" not in taken and "goes back" not in taken.get("keywords", [])


# Three players in two rounds (2026-12-28 and 29) called it a fault that Smuggler's Copter, "you may draw a card", drew by itself and then asked what goes.
def test_whether_one_draws_and_discards_is_asked():
    t = Table(Scene(mine=["Smuggler's Copter", "Vorstclaw"], colours="B"))
    t.scene.do(next(m for m in D.moves(t.game.g) if m[0] == "act"))
    while t.game.g.ask.kind == "choice":
        t.scene.pick("Vorstclaw")
    deck = len(t.game.g.lib[0])
    t.scene.attack("Smuggler's Copter")
    assert t.game.g.ask.options == (True, False) and len(t.game.g.lib[0]) == deck


# Reported by players, 2026-12-29: the price for playing it stood over a card whose Ninjutsu alone could be paid.
def test_a_card_in_the_hand_shows_the_price_that_can_be_paid():
    s = Scene(hand=["Throat Slitter"], mine=["Slither Blade"], colours="UB").attack("Slither Blade")
    card = Table(s).board["cards"][s.id("Throat Slitter")]
    assert (card["cost"], card["printed"]) == ("{2}{B}", "{4}{B}")


# 29 December 2026, found by scripts/table/lead/wander.py: a match lost to an empty library was drawn for ever, and the server with it. Only a life at 0 had been thought of.
@pytest.mark.parametrize("how", ["empty library", "life"])
def test_the_last_page_comes_however_the_match_was_lost(how):
    def too_long(*_: Any) -> None:
        raise TimeoutError("the last page is never drawn")

    g = (t := Table(Scene(mine=["Attended Knight"], theirs=["Vorstclaw"], colours="W"))).game.g
    g.life[0], g.drawn[0] = (0, g.drawn[0]) if how == "life" else (g.life[0], -1)
    assert D.state_based(g) and g.over == 1
    was = signal.signal(signal.SIGALRM, too_long)
    signal.alarm(5)
    try:
        assert GAME.at_end(t.game, SEATS[0])["you"]["life"] == g.life[0]
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, was)
