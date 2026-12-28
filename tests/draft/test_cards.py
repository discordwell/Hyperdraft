"""The cards of the draft: each does what it prints, and what a match showed that one did not."""
from __future__ import annotations

import random
import re
from typing import Iterator

import pytest

from src.cards.cube import BENCH, CUBE
from src.engine import draft_core as D
from src.table.games._draft_board import words_of
from tests.draft.scene import Scene, Table
from tests.magic_printed import Body, Seen, Snapshot, never_shown, thing

ZONES = {"bf": "battlefield", "lib": "library", "grave": "graveyard"}
MINE = ["Soul Warden", "Healer's Hawk", "Vorstclaw", "Alloy Myr", "Changeling Outcast", "Elvish Visionary", "Ravenous Baloth", "Typhoid Rats+1", "Mogg Fanatic"]
THEIRS = ["Vorstclaw", "Penumbra Spider", "Ornithopter", "Bonesplitter", "Impact Tremors", "Llanowar Elves"]
NAMES = [*CUBE, *BENCH]


def printed(name: str) -> str:
    """Its text, where a sum is said in another way as the sum: a token is no card that lies in exile, and who populates makes two."""
    return D.card_named(name).text.replace("Exile that token at end of combat.", "").replace("Create a 1/1 white Bird creature token with flying, then populate", "Create two 1/1 white Bird creature tokens with flying")


def seen(g: D.Game) -> Seen:
    return Seen(Snapshot(dict(enumerate(g.life)), {0: len(g.hand[0]), 1: len(g.hand[1])},
                         {i: thing(ZONES.get(o.zone, o.zone), o.owner, o.dmg, {"+1/+1": o.plus}) for i, o in g.obj.items()}),
                {i: Body((v.p, v.t), (g.obj[i].card.p, g.obj[i].card.t), v.kw) for i, v in D.view(g).items()}, {i: g.obj[i].stamp for i in g.bf})


def play(name: str, seed: int) -> Iterator[tuple[Seen, Seen]]:
    """Both sides move by chance for some thirty moves, who holds the card mostly with it; the moments that were its own."""
    dice, card = random.Random(seed), D.card_named(name)
    where = dice.choice(["hand", "hand", "mine", "grave"] if "Instant" not in card.types and "Sorcery" not in card.types else ["hand", "hand", "hand", "grave"])
    colours = [c for c in "WUBRG" if any(c in pip for cost in [card.cost, *(act.cost for act in card.acts)] for pip in cost.pips)]
    side = {"hand": ["Lightning Bolt", "Gravedigger", "Island", "Raise the Alarm", "Doom Blade"], "mine": dice.sample(MINE, 6),
            "grave": ["Elvish Visionary", "Lightning Bolt", "Forest", "Ornithopter", "Soul Warden"]}
    side[where] = [name, *side[where]]
    s = Scene(**side, theirs=dice.sample(THEIRS, 5), their_hand=["Spectral Sailor", "Lightning Bolt", "Island"], their_grave=["Alloy Myr", "Forest"],
              library=dice.choice([["Forest", "Bottle Gnomes", "Lightning Bolt", "Mountain"], ["Bottle Gnomes", "Ornithopter", "Forest", "Forest"]]),
              colours="".join(colours) + "RBW", lands=16, their_lands=4, life=dice.choice([20, 30]))
    g, moments = s.g, []
    me = next(i for i, o in g.obj.items() if o.card.name == name and o.owner == 0)

    def happens(kind: str, source: str | None, facts: dict) -> None:
        now = seen(g)
        if source == me or me in facts.get("sent", ()):
            moments.append((last[0], now))
        last[0] = now
    g.witness = happens
    for _ in range(30):
        if g.ask is None:
            break
        moves = D.moves(g)
        own = [m for m in moves if len(m) > 1 and (m[1] == me or m[0] == "attack" and me in m[1])]
        if g.ask.seat == 0 or g.ask.kind not in ("main", "respond"):
            move = dice.choice(own) if own and dice.random() < .8 else dice.choice(moves) if dice.random() < .6 else moves[0]
        else:
            move = D.PASS if dice.random() < .7 else dice.choice(moves)
        last = [seen(g.ask.resume[0] if g.ask.resume else g)]     # a question on the way is no moment of its own
        D.apply(g, move)
        yield from moments
        moments.clear()


# As printed, 2026-12-22: 286 cards read line by line, and 22 did something else in a match.
@pytest.mark.parametrize("part", range(4))
def test_a_card_does_what_it_prints(part):
    assert never_shown(NAMES[part::4], printed, play, 60) == []


# Playing a card does not show that it cost too little: none may cost anything else than it prints.
def test_an_ability_costs_what_its_card_prints():
    for name in NAMES:
        for act in D.card_named(name).acts:
            cost = words_of(act.cost) if act.cost.value else ""
            printed_as = rf"(?<!\}}){re.escape(cost)}(?!\{{)" if cost else r"^(Crew|(\{T\})?[^{\n]*:)"
            assert re.search(printed_as, D.card_named(name).text, re.M), (name, cost)


# Nor what it does only sometimes, or only to some: one it may be aimed at, and one it may not.
def test_a_card_is_aimed_only_at_what_it_prints():
    for spell, one, other in [("Sunlance", "Vorstclaw", "Soul Warden"), ("Doom Blade", "Vorstclaw", "Typhoid Rats"), ("Claim the Firstborn", "Soul Warden", "Vorstclaw"),
                              ("Fatal Push", "Soul Warden", "Vorstclaw"), ("Putrefy", "Bonesplitter", "Impact Tremors"), ("Into the Roil", "Impact Tremors", "Plains"),
                              ("Condemn", "Vorstclaw", "Soul Warden")]:
        s = Scene(hand=[spell], theirs=[one, other], colours="WUBRG")
        t = Table(s, attacks="Vorstclaw") if spell == "Condemn" else Table(s)
        aims = {target for a in t.moves().values() if a.source == s.id(spell) for target in a.targets}
        assert s.id(one) in aims and s.id(other) not in aims, spell
    for others, life in ((0, 19), (2, 20 - 3 - 2 - 2)):
        s = Scene(mine=["Boros Elite"] + ["Alloy Myr"] * others).attack("Boros Elite", *[f"Alloy Myr#{n + 1}" for n in range(others)])
        assert s.life[1] == life, "with two others it has +2/+2"


# ---------------------------------------------------------------- the same reading: where a match puts a card. Answered, come back,
# taken, or beside another that minds. Each of these went otherwise until 2026-12-22.

def their_answer(s: Scene, name: str, at: str) -> None:
    """The other side uses this before what is on the stack happens."""
    D.apply(s.g, next(m for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id(name) and m[3] == (s.id(at),)))


def test_the_soldiers_of_hero_of_bladehold_are_there_for_the_battle_cry():
    t = Table(Scene(mine=["Hero of Bladehold"]))
    t.do("Hero of Bladehold attacks"), t.do("go:attack")
    assert t.game.g.life[1] == 20 - 3 - 2 * 2


def test_an_aura_that_comes_back_goes_on_a_creature():
    """Control Magic blinked by Brago lay on the table on nothing."""
    s = Scene(hand=["Control Magic"], mine=["Brago, King Eternal"], theirs=["Vorstclaw", "Grave Titan"], colours="U")
    s.cast("Control Magic", "Vorstclaw").attack("Brago, King Eternal").pick("Control Magic", None)
    Table(s).do("Control Magic goes on: their Grave Titan")
    assert (s.obj("Grave Titan").ctl, s.obj("Vorstclaw").ctl) == (0, 1)


def test_what_is_blinked_is_aimed_at_and_comes_back_to_its_owner():
    s = Scene(mine=["Brago, King Eternal", "Phantasmal Dragon", "Thraben Inspector"]).attack("Brago, King Eternal")
    s.pick("Phantasmal Dragon", "Thraben Inspector", None)
    assert s.zone("Phantasmal Dragon") == "grave" and s.count("Clue") == 1
    s = Scene(hand=["Charming Prince"], mine=["Vorstclaw"], theirs=["Sower of Temptation"])
    D.take_control(s.g, s.id("Vorstclaw"), 1, s.id("Sower of Temptation"))
    assert s.cast("Charming Prince").pick("Vorstclaw").end().obj("Vorstclaw").ctl == 0


def test_a_changeling_is_no_swamp():
    t = Table(Scene(grave=["Jarad, Golgari Lich Lord"], mine=["Changeling Outcast"], colours="G"))
    assert not [a for a in t.moves().values() if a.label.startswith("Jarad")]


def test_what_is_left_of_an_ability_happens_though_its_creature_is_gone():
    s = Scene(hand=["Burning Sun's Avatar"], theirs=["Mogg Fanatic"], colours="R").cast("Burning Sun's Avatar")
    D.apply(s.g, D.PASS), D.apply(s.g, ("pick", s.id("Mogg Fanatic")))
    their_answer(s, "Mogg Fanatic", "me")
    assert s.life == (19, 17)
    s = Scene(mine=["Glorybringer"], theirs=["Mogg Fanatic"], colours="R").attack("Glorybringer")
    D.apply(s.g, ("pick", s.id("Mogg Fanatic")))
    their_answer(s, "Mogg Fanatic", "me")
    assert s.end().end().obj("Glorybringer").tapped, "exerted all the same"


def test_counters_dealt_out_together_are_one_more_for_each_creature():
    s = Scene(hand=["Verdurous Gearhulk"], mine=["Conclave Mentor"], colours="G").cast("Verdurous Gearhulk")
    s.pick("Verdurous Gearhulk", "Verdurous Gearhulk", "Verdurous Gearhulk", "Conclave Mentor")
    assert s.size("Verdurous Gearhulk") == (8, 8) and s.size("Conclave Mentor") == (4, 4)


def test_an_evoked_creature_can_be_saved():
    t = Table(Scene(hand=["Mulldrifter", "Ephemerate"], colours="WU", lands=4))
    t.do(next(a.label for a in t.moves().values() if a.placement == "use:evoke"))
    t.do("Cast Ephemerate → your Mulldrifter")
    assert len(t.board["you"]["hand"]) == 4 and len(t.board["you"]["creatures"]) == 1


def test_ragavan_can_be_given_up_before_he_leaves():
    s = Scene(mine=["Kari Zev, Skyship Raider", "Goblin Bombardment"], colours="R").attack("Kari Zev, Skyship Raider")
    while s.ask.window == "blocks":
        s.pass_()
    assert s.use("Goblin Bombardment", "them").pick("Ragavan").life[1] == 16


def test_creatures_that_die_together_die_as_they_stood():
    for mine in (["Angel of Invention", "Conclave Mentor"], ["Conclave Mentor", "Angel of Invention"]):
        assert Scene(hand=["Fumigate"], mine=mine).cast("Fumigate").life[0] == 20 + 2 + 3


def test_a_spell_cast_free_can_be_kicked():
    s = Scene(hand=["Shardless Agent"], library=["Into the Roil"], theirs=["Vorstclaw"], colours="UG", lands=5).cast("Shardless Agent")
    assert "Cast Into the Roil free with kicker → their Vorstclaw" in [a.label for a in Table(s).moves().values()]


def test_boros_charm_saves_what_is_no_creature():
    s = Scene(hand=["Boros Charm"], mine=["Loxodon Warhammer"], theirs=["Thrashing Brontodon"], their_lands=1, colours="RW").their_turn()
    their_answer(s, "Thrashing Brontodon", "Loxodon Warhammer")
    assert s.cast("Boros Charm", mode=1).zone("Loxodon Warhammer") == "bf"


def test_who_destroys_journey_to_nowhere_too_soon_loses_the_creature_for_good():
    s = Scene(hand=["Journey to Nowhere"], theirs=["Vorstclaw", "Thrashing Brontodon"], their_lands=1, colours="W")
    s.cast("Journey to Nowhere").pick("Vorstclaw")
    their_answer(s, "Thrashing Brontodon", "Journey to Nowhere")
    assert s.zone("Journey to Nowhere") == "grave" and s.zone("Vorstclaw") == "exile"


def test_what_is_an_instant_is_asked_for_at_the_end_of_their_turn():
    """Cycling Unearth and Scavenging Ooze's meal were offered in one's own main phases only."""
    for how in ({"hand": ["Unearth"]}, {"mine": ["Scavenging Ooze"], "their_grave": ["Vorstclaw"]}):
        s = Scene(colours="BG", lands=2, **how).end()
        D.apply(s.g, D.PASS)
        assert (s.g.ask.seat, s.g.ask.window) == (0, "end") and len(D.moves(s.g)) > 1, how


# ---------------------------------------------------------------- what pays

# A player, 2026-12-27: Scavenging Ooze took both Forests, and the Plains that was left could not pay for its own meal.
def test_what_is_left_untapped_can_still_pay_for_what_stands_on_the_table():
    for hand, mine in ((["Scavenging Ooze"], []), (["Elvish Visionary"], ["Scavenging Ooze"])):
        s = Scene(hand=hand, mine=mine, their_grave=["Vorstclaw"], colours="WGG", lands=3).cast(hand[0])
        assert [m for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id("Scavenging Ooze")], hand


# A player, 2026-12-28: four of five Forests paid for two Equipments, and both Swamps stayed, which nothing asked for.
def test_a_colour_that_nothing_asks_for_is_spent_first():
    s = Scene(mine=["Imperious Perfect", "Vorstclaw", "Loxodon Warhammer"], colours="BGBGGGG", lands=7).use("Loxodon Warhammer", "Vorstclaw")
    assert sorted(made for _, made, _ in D.sources(s.g, 0)) == ["G"] * 4


# Skullclamp offered to go to the creature that wore it, for its price and to no end (a player, 2026-12-28).
def test_an_equipment_moves_only_to_another_creature():
    s = Scene(mine=["Imperious Perfect", "Vorstclaw", "Skullclamp"], colours="G").use("Skullclamp", "Vorstclaw")
    assert [m[3] for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id("Skullclamp")] == [(s.id("Imperious Perfect"),)]


# Magic's awake land that paid, and Rishkar's {G} from a creature that taps itself for the ability (reported 2026-12-24 in Magic).
def test_what_a_fight_misses_least_pays_first_and_what_taps_itself_pays_nothing():
    for grown, small in (("Llanowar Elves", "Alloy Myr"), ("Alloy Myr", "Llanowar Elves")):
        s = Scene(mine=[f"{grown}+2", small], hand=["Elvish Visionary"], colours="G", lands=1).cast("Elvish Visionary")
        assert s.obj(small).tapped and not s.obj(grown).tapped
    for name in NAMES:
        for n, act in enumerate(D.card_named(name).acts):
            if act.tap and act.cost.value and act.zone == "bf":
                s = Scene(mine=[f"{name}+1", "Rishkar, Peema Renegade"], grave=["Soul Warden"], colours=next((c for pip in act.cost.pips for c in pip), "G"),
                          lands=act.cost.value - 1)
                s.g.obj[s.id("Rishkar, Peema Renegade")].tapped = True
                assert not [m for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id(name) and m[2] == n], name
