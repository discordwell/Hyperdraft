"""The draft's match at the table: what a move leads to, and what the board says a fight will come to."""
from __future__ import annotations

import random
from typing import Any

import pytest

from src.ai.draft import quick, registry
from src.ai.draft.port import HAND, PORT, SEATS, DraftGame, write
from src.ai.core.fork import fork
from src.cards.cube import BENCH, CUBE
from src.cards.cube.decks import DECKS
from src.engine import draft_core as D
from src.table.games import _draft_board as view
from src.table.games._as_cast import as_cast
from src.table.games.draft import GAME
from tests.draft.scene import Scene


class Table:
    """A scene with you at the board."""

    def __init__(self, scene: Scene, attacks: str = ""):
        """``attacks``: it is their turn, and this creature of theirs attacks you."""
        g = scene.g
        if attacks:
            g.active, g.step, g.ask, g.passed = 1, "main1", None, 0
            D.advance(g)
            D.apply(g, D.PASS)
            D.apply(g, ("attack", (scene.id(attacks),)))
        self.scene, self.game = scene, DraftGame(g, (0,))

    def moves(self) -> dict[str, Any]:
        return {a.id: a for a in HAND.legal(self.game, HAND.decision(self.game))}

    def do(self, words: str) -> list:
        """Make the move whose id or label this is, and say what happened."""
        a = next(a for a in self.moves().values() if words in (a.id, a.label))
        assert a.disabled_reason is None, a.disabled_reason
        assert GAME.hand.apply(self.game, a).ok
        return self.game.told.pop(SEATS[0], [])

    @property
    def board(self) -> dict[str, Any]:
        return view.board(self.game, SEATS[0])

    @property
    def fight(self) -> dict[str, Any]:
        return self.board["combat"]

    def named(self, name: str) -> str:
        return next(i for i, c in self.board["cards"].items() if c["name"] == name)


def test_an_attack_goes_on_with_the_goblin_that_has_to_join_it():
    """Legion Warboss makes a Goblin at the start of combat that must attack: the attack that was pressed was refused."""
    t = Table(Scene(mine=("Legion Warboss", "Attended Knight"), theirs=("Vorstclaw",), colours="RW"))
    t.do("send_all")
    t.do("go:attack")
    assert len(t.game.g.att) == 3
    assert {t.game.g.obj[i].card.name for i in t.game.g.att} == {"Legion Warboss", "Attended Knight", "Goblin"}


def _aspirant(*others: str, **kw) -> Table:
    """Luminarch Aspirant asks at the beginning of combat who gets her counter."""
    return Table(Scene(mine=("Luminarch Aspirant", "Soul Warden", *others), colours="WR", **kw))


def test_the_attack_you_pressed_goes_on_once_the_counter_lies():
    """critic-12b: "Attack with 1", on whom, "Attack with 1": it had to be said twice every turn."""
    t = _aspirant(their_life=20)
    aspirant, warden = t.named("Luminarch Aspirant"), t.named("Soul Warden")
    t.do(f"send:{aspirant}")
    t.do("go:attack")
    assert t.game.g.ask.kind == "target"
    t.do(write(("pick", aspirant)))
    assert t.game.g.life[1] == 18 and t.game.g.obj[aspirant].plus == 1 and t.game.g.step == "main2"

    t = _aspirant("Legion Warboss")     # who has to come along does
    t.do(f"send:{warden}")
    t.do("go:attack")
    while t.game.g.ask.kind == "target":
        t.do(write(("pick", warden)))
    assert t.game.g.life[1] == 20 - 2 - 1 and t.game.g.obj[t.named("Goblin")].tapped


def test_the_turn_you_ended_ends_once_the_counter_lies():
    """critic-12b: "End turn", on whom, "No attack", "End turn"."""
    t = _aspirant()
    warden, turn = t.named("Soul Warden"), t.game.g.turn
    t.do("go:end")
    assert t.game.g.ask.kind == "target"
    # Pointing at her shows what the counter does, and not their next turn.
    look = fork(t.game)
    look.g.quiet = 0
    assert GAME.hand.apply(look, next(a for a in t.moves().values() if a.id == write(("pick", warden)))).ok
    assert look.g.turn == turn and look.g.obj[warden].plus == 1
    t.do(write(("pick", warden)))
    assert t.game.g.turn == turn + 1 and t.game.g.obj[warden].plus == 1 and t.game.g.life[1] == 20


def test_an_attack_is_looked_at_again_where_they_did_something_in_between():
    """The other side answers the counter with a spell: what was pressed was pressed at another table."""
    t = _aspirant(their_hand=("Lightning Bolt",), their_lands=0)
    g = t.game.g
    for _ in range(2):
        oid = D.new_id(g)
        g.obj[oid] = D.Obj(oid, D.card_named("Mountain"), 1, "bf")
        g.bf.append(oid)
    aspirant, warden = t.named("Luminarch Aspirant"), t.named("Soul Warden")
    t.do("send_all")
    t.do("go:attack")
    t.do(write(("pick", aspirant)))
    assert g.ask.seat == 1 and g.ask.kind == "respond"
    bolt = next(a for a in PORT.legal(t.game, PORT.decision(t.game)) if a.kind == "cast" and a.targets == (warden,))
    assert GAME.port.apply(t.game, bolt).ok
    while g.ask.seat == 1:
        assert GAME.port.apply(t.game, PORT.legal(t.game, PORT.decision(t.game))[0]).ok
    assert g.ask.kind == "attack" and not g.att
    assert [lane["attacker"] for lane in t.fight["lanes"]] == [aspirant]


def test_while_they_choose_whom_to_give_up_no_number_stands_for_how_the_fight_ends():
    """The critic, 2026-12-24: on an attacker for whom she gave up three others stood 7, 0, 8, 0, 9."""
    t = Table(Scene(theirs=("Carrion Feeder", "Attended Knight"), mine=("Vorstclaw",)), attacks="Carrion Feeder")
    g = t.game.g
    D.apply(g, ("block", ()))
    told = [t.fight["lanes"][0]["through"]]
    D.apply(g, ("act", t.scene.id("Carrion Feeder"), 0, ()))
    assert g.ask.prompt == "Sacrifice" and t.fight["result"] is None
    told.append(t.fight["lanes"][0]["through"])
    D.apply(g, ("pick", t.scene.id("Attended Knight")))
    told.append(t.fight["lanes"][0]["through"])
    assert told == [1, None, 2]


def test_who_has_struck_first_has_no_number_any_more():
    """Seen on 2026-12-24: a 0 stood on Attended Knight until the others had struck too."""
    s = Scene(theirs=("Attended Knight", "Carrion Feeder"), mine=("Vorstclaw",), hand=("Lightning Bolt",), colours="RW")
    t = Table(s, attacks="Attended Knight")
    g = t.game.g
    D.apply(g, ("block", ()))
    while not g.fs:
        assert "struck" not in t.fight["lanes"][0] and t.fight["lanes"][0]["through"] == 2
        D.apply(g, D.PASS)
    assert t.fight["stage"] == "blocked" and t.fight["lanes"][0]["struck"] is True


def test_going_to_combat_first_waits_for_the_attack():
    t = _aspirant()
    t.do("go:combat")
    t.do(write(("pick", t.named("Soul Warden"))))
    assert t.game.g.ask.kind == "attack" and not t.game.placed


def test_no_question_has_an_answer_nobody_wants():
    """critic-12b: "Viashino Pyromancer asks whether his 2 go to them or to me". What does harm goes to the other side by itself, and
    a card is drawn; it is asked where somebody could want the other."""
    def ask(s: Scene) -> Any:
        a = s.ask
        return None if a.kind in ("main", "respond") else a.options

    s = Scene(hand=["Viashino Pyromancer"], colours="R").cast("Viashino Pyromancer")
    assert ask(s) is None and s.life == (20, 18)
    s = Scene(hand=["Doom Blade"], mine=["Blood Artist"], theirs=["Penumbra Spider"], colours="B").cast("Doom Blade", "Penumbra Spider")
    assert ask(s) is None and s.life == (21, 19)
    s = Scene(hand=["Lightning Bolt"], mine=["Looter il-Kor", "Curiosity"])
    s.obj("Curiosity").att = s.id("Looter il-Kor")
    assert set(ask(s.attack("Looter il-Kor"))) <= set(s.g.hand[0]), "two cards are drawn: only what to discard is asked"

    # The library runs low: to draw or not is a question again.
    s = Scene(mine=["Ninja of the Deep Hours"])
    s.g.lib = (s.g.lib[0][:3], s.g.lib[1])
    assert ask(s.attack("Ninja of the Deep Hours")) == (True, False)

    # One kind of land to find: it is found. Two: which. A card on top that one knows and would lose: whether at all.
    s = Scene(hand=["Solemn Simulacrum"]).cast("Solemn Simulacrum")
    assert ask(s) is None and s.count("Plains") == 5
    s = Scene(hand=["Solemn Simulacrum"], library=["Lightning Bolt", "Swamp"]).cast("Solemn Simulacrum")
    assert len(ask(s)) == 2 and None not in ask(s)
    s = Scene(hand=["Solemn Simulacrum"], library=["Lightning Bolt", "Swamp"])
    s.g.known = (s.g.known[0] | {s.g.lib[0][0]}, s.g.known[1])
    assert ask(s.cast("Solemn Simulacrum"))[-1] is None
    top = s.g.lib[0][0]
    assert s.pick(None).g.lib[0][0] == top, "what lies on top stays there"

    # Gatekeeper of Malakir: a death on one's own side is something to want where somebody gains by it.
    assert ask(Scene(hand=["Gatekeeper of Malakir"], theirs=["Soul Warden"], colours="B").cast("Gatekeeper of Malakir", kick=True)) is None
    s = Scene(hand=["Gatekeeper of Malakir"], mine=["Kokusho, the Evening Star"], theirs=["Soul Warden"], colours="B")
    assert ask(s.cast("Gatekeeper of Malakir", kick=True)) == ("p2", "p1")


def test_the_three_things_the_prince_can_do_stand_side_by_side():
    """critic-12b: first whom he sends away, and only behind "Scry or life instead" the other two."""
    def prince() -> Table:
        t = Table(Scene(hand=("Charming Prince",), mine=("Attended Knight",), library=("Island", "Swamp")))
        t.do("Cast Charming Prince")
        return t
    t = prince()
    assert [(a.label, a.targets) for a in t.moves().values() if a.kind == "choose"] == [
        ("Charming Prince → your Attended Knight", (t.named("Attended Knight"),)), ("Charming Prince: Scry 2", ()), ("Charming Prince: Gain 3 life", ())]
    t.do("Charming Prince: Gain 3 life")
    assert t.game.g.life[0] == 23 and t.game.g.ask.kind == "main"
    t = prince()
    t.do("Charming Prince: Scry 2")
    assert t.game.g.ask.prompt == "Scry"
    t = prince()
    t.do("Charming Prince → your Attended Knight")
    assert t.game.g.obj[next(i for i, o in t.game.g.obj.items() if o.card.name == "Attended Knight")].zone == "exile"


def test_a_card_they_lose_by_chance_is_shown_and_not_to_be_taken_back():
    """Hypnotic Specter's hit named a card of their hand, and the attack could be taken back."""
    t = Table(Scene(mine=("Hypnotic Specter",), their_hand=["Island", "Swamp"], colours="B"))
    start = fork(t.game)
    t.do(f'send:{t.named("Hypnotic Specter")}')
    assert not GAME.shows(start, t.game, SEATS[0], None)
    t.do("go:attack")
    assert len(t.game.g.hand[1]) == 1 and GAME.shows(start, t.game, SEATS[0], None)


def test_a_choice_still_open_is_a_range_and_not_a_promise():
    """Luminarch Aspirant's counter was drawn on one creature before anybody had chosen it."""
    t = Table(Scene(mine=("Luminarch Aspirant", "Looter il-Kor"), colours="WU"))
    t.do("send_all")
    lanes = {t.board["cards"][lane["attacker"]]["name"]: lane for lane in t.fight["lanes"]}
    assert (lanes["Looter il-Kor"]["through"], lanes["Looter il-Kor"]["most"]) == (1, 2)
    assert t.fight["result"]["foe"] == 17 and "between" not in t.fight["result"], "whoever gets it, three come through"
    t.do("go:combat")
    t.do(f'["pick","{t.named("Looter il-Kor")}"]')
    t.do("send_all")
    lanes = {t.board["cards"][lane["attacker"]]["name"]: lane for lane in t.fight["lanes"]}
    assert lanes["Looter il-Kor"]["through"] == 2 and "most" not in lanes["Looter il-Kor"]


def test_an_attack_they_can_still_block_is_no_certain_kill():
    t = Table(Scene(mine=("Vorstclaw", "Wall of Omens"), theirs=("Attended Knight",), their_life=7, colours="G"))
    t.do(f'send:{t.named("Vorstclaw")}')
    assert t.fight["result"]["between"] == {"foe": [0, 7]} and t.fight["lanes"][0]["open"]
    past = Table(Scene(mine=("Hypnotic Specter", "Hypnotic Specter"), theirs=("Attended Knight",), their_life=4, colours="B"))
    past.do("send_all")
    assert past.fight["result"]["foe"] == 0 and "between" not in past.fight["result"] and not past.fight["lanes"][0]["open"]


def test_who_comes_back_when_the_priest_falls_is_shown():
    s = Scene(hand=("Banisher Priest",), theirs=("Hypnotic Specter", "Vorstclaw"), colours="WB")
    s.cast("Banisher Priest").pick("Hypnotic Specter")
    while s.g.stack or s.g.ask.kind != "main":
        D.apply(s.g, D.PASS)
    t = Table(s, attacks="Vorstclaw")
    assert t.board["ask"]["kind"] == "block" and "comes" not in t.fight["result"]
    t.do(f'guard:{s.id("Banisher Priest")}>{s.id("Vorstclaw")}')
    assert [(x["name"], x["by"], x["n"]) for x in t.fight["result"]["comes"]] == [("Hypnotic Specter", "foe", 1)]


def test_evoke_is_a_way_of_its_own_and_says_what_it_does():
    """With three lands Mulldrifter let go on the table was evoked, and died, without a word."""
    t = Table(Scene(hand=("Mulldrifter",), colours="U", lands=3))
    casts = [a for a in t.moves().values() if a.source == t.named("Mulldrifter") and a.disabled_reason is None]
    assert [a.placement for a in casts] == ["use:evoke"]
    assert any(u.get("id") == "evoke" and "dies" in u["label"] for u in t.board["cards"][t.named("Mulldrifter")]["uses"])
    rich = Table(Scene(hand=("Mulldrifter",), colours="U", lands=5))
    assert {a.placement for a in rich.moves().values() if a.source == rich.named("Mulldrifter")} == {"use:evoke", None}


def test_what_choosing_nothing_does_is_said():
    t = Table(Scene(mine=("Shambling Ghast",), theirs=("Vorstclaw", "Attended Knight"), colours="B"), attacks="Vorstclaw")
    t.do(f'guard:{t.named("Shambling Ghast")}>{t.named("Vorstclaw")}')
    t.do("go:block")
    assert "a Treasure instead" in t.moves()['["pick",null]'].label


def test_a_spell_cast_at_nobody_says_so():
    """The button beside a graveyard's Travel Preparations said only "Flash back Travel Preparations", and cast it for nothing (2026-12-23)."""
    t = Table(Scene(hand=("Travel Preparations", "Llanowar Elves"), mine=("Experiment One",), grave=("Travel Preparations",), colours="WG"))
    said = {a.label for a in t.moves().values() if not a.targets}
    assert {"Cast Travel Preparations without a target", "Flash back Travel Preparations without a target", "Cast Llanowar Elves"} <= said


def test_letting_them_through_shows_the_life_before_the_blows():
    """"No blocks" showed the life after the damage for a moment, then the old one, then the new one: -7, +7, -7."""
    t = Table(Scene(mine=("Attended Knight",), theirs=("Vorstclaw",), colours="W"), attacks="Vorstclaw")
    lives = [h.board["you"]["life"] for h in t.do("go:block")]
    assert lives[0] == 20 and lives[-1] == 13 and lives == sorted(lives, reverse=True)


def test_who_dies_in_a_fight_falls_with_the_blow_and_does_not_come_home():
    """The core tells of the blows before it takes the dead away: they stood in their row again, whole, and only then were torn (2026-12-23)."""
    s = Scene(mine=("Attended Knight", "Vorstclaw"), theirs=("Vorstclaw", "Elephant"), colours="W", life=3)
    s.g.active, s.g.step, s.g.ask, s.g.passed = 1, "main1", None, 0
    D.advance(s.g)
    D.apply(s.g, D.PASS)
    D.apply(s.g, ("attack", (s.id("Vorstclaw#2"), s.id("Elephant"))))
    t, knight = Table(s), s.id("Attended Knight")
    t.do(f'guard:{knight}>{s.id("Vorstclaw#2")}')
    first, last = [h for h in t.do("go:block") if h.kind == "damage"]
    assert [b["falls"] for b in first.beats] == [[]] and knight in first.board["you"]["creatures"]
    assert [to for b in last.beats for to in b["falls"]] == [knight]
    assert t.game.g.over is not None and last.board["you"]["life"] == 0     # in a match that ends with these blows, too
    assert knight in last.board["you"]["graveyard"] and knight not in last.board["you"]["creatures"]
    assert knight in t.board["you"]["graveyard"]        # and on the last page, where he stood whole again (2026-12-24)


def test_once_it_is_enough_the_rest_of_an_attack_comes_as_one_blow():
    """Five more struck a player who was at nought, one after the other, down to -14 (2026-12-23)."""
    s = Scene(mine=("Attended Knight",), theirs=("Healer's Hawk", "Vorstclaw", "Blade Splicer", "Grave Titan", "Elephant"), colours="W", life=8)
    s.g.active, s.g.step, s.g.ask, s.g.passed = 1, "main1", None, 0
    D.advance(s.g)
    D.apply(s.g, D.PASS)
    t = Table(s)
    D.apply(s.g, ("attack", tuple(s.id(n) for n in ("Healer's Hawk", "Vorstclaw", "Blade Splicer", "Grave Titan", "Elephant"))))
    fight = next(h for h in t.do("go:block") if h.kind == "damage")
    assert [[n for _, _, n in b["blows"]] for b in fight.beats] == [[1], [7, 1, 6, 3]]


def test_the_ability_of_a_token_that_was_given_up_for_it_has_a_name():
    """A Clue is gone by the time it draws a card: "it's ability happens"."""
    s = Scene(hand=("Thraben Inspector",), colours="W")
    s.cast("Thraben Inspector")
    while s.g.stack:
        D.apply(s.g, D.PASS)
    t = Table(s)
    assert [h.label for h in t.do("Clue: Sacrifice: draw a card")][-1] == "Clue's ability: you draw a card"


def test_an_ability_says_what_it_did():
    """"Hellrider's ability goes off", twice, and nowhere that each took a life (the critic, 2026-12-23)."""
    t = Table(Scene(mine=("Hellrider",), colours="R"))
    t.do(f'send:{t.named("Hellrider")}')
    assert "Hellrider's ability: they lose 1 life" in [h.label for h in t.do("go:attack")]
    assert [h.label for h in Table(Scene(hand=("Wall of Omens",), colours="W")).do("Cast Wall of Omens")][-1] == "Wall of Omens's ability: you draw a card"


def test_a_block_that_is_told_says_what_the_fight_will_come_to():
    """The board of the step "they block" said that whoever was not blocked did nothing."""
    s = Scene(mine=("Vorstclaw", "Attended Knight"), theirs=("Wall of Omens",), their_hand=("Into the Roil",), their_lands=4, colours="G")
    s.attack("Vorstclaw", "Attended Knight")
    while s.g.ask.kind != "block":
        D.apply(s.g, D.PASS)
    boards = {}
    s.g.witness = lambda kind, source, facts: boards.setdefault(kind, view.board(DraftGame(s.g, (0,)), SEATS[0])["combat"])
    D.apply(s.g, ("block", ((s.id("Wall of Omens"), s.id("Vorstclaw")),)))
    assert boards["block"]["stage"] == "blocked" and boards["block"]["result"]["foe"] == 18
    assert sorted(lane["through"] for lane in boards["block"]["lanes"]) == [0, 2]


def test_a_creature_is_not_offered_as_the_target_of_its_own_damage():
    """A second click on Mogg Fanatic, after combat, gave it up to shoot itself."""
    t = Table(Scene(mine=("Mogg Fanatic", "Attended Knight"), theirs=("Vorstclaw",), colours="RW"))
    aims = [a.label for a in t.moves().values() if a.label.startswith("Mogg Fanatic: Sacrifice")]
    assert len(aims) == 3 and not any(label.endswith("your Mogg Fanatic") for label in aims)


class Theirs(Table):
    """The other side's turn, with you holding something; ``they`` moves for them."""

    def __init__(self, scene: Scene):
        super().__init__(scene)
        self.scene, g = scene, scene.g
        g.active, g.step, g.ask, g.passed = 1, "main1", None, 0
        D.advance(g)

    def they(self, *move: Any) -> str:
        """They cast a card, use one or attack; what you are asked then, or nothing."""
        kind, *names = move
        g, ids = self.game.g, tuple(self.scene.id(n) for n in names)
        made = next(m for m in D.moves(g) if m[0] == kind and (
            kind == "pass" or (m[1] == ids if kind == "attack" else m[1] == ids[0] and set(m[3]) == set(ids[1:]))))
        PORT.do(self.game, made)
        return self.asked

    @property
    def asked(self) -> str:
        a = self.game.g.ask
        return a.window if a.kind == "respond" and a.seat == 0 else ""


def test_one_cheap_answer_does_not_stop_their_turn_at_every_step():
    """Swords to Plowshares in hand: a creature, its arrival, its ability, the attack, the blocks and the end each asked."""
    t = Theirs(Scene(hand=["Swords to Plowshares"], theirs=["Attended Knight", "Vorstclaw"], their_hand=["Whirler Rogue"], their_lands=4, lands=1))
    assert t.they("cast", "Whirler Rogue") == ""
    assert t.they("act", "Whirler Rogue", "Attended Knight") == ""
    assert t.they("pass") == ""
    assert t.they("attack", "Attended Knight", "Vorstclaw") == "attack"
    t.do('["pass"]')        # the Knight strikes first, and is not asked about again before the other blow
    assert (t.asked, t.game.g.step, t.game.g.life[0]) == ("", "main2", 11)
    assert t.they("pass") == "end"


@pytest.mark.parametrize("held, theirs, move", [
    ("Mana Leak", "Soul Warden", ("cast", "Soul Warden")),                              # it can be countered
    ("Swords to Plowshares", "Doom Blade", ("cast", "Doom Blade", "Kor Skyfisher")),    # it is aimed at yours
    ("Lightning Bolt", "Travel Preparations", ("cast", "Travel Preparations", "Attended Knight#2", "Elephant")),    # soon too big
])
def test_you_are_asked_where_waiting_would_cost_the_answer(held, theirs, move):
    t = Theirs(Scene(hand=[held], mine=["Kor Skyfisher"], theirs=["Attended Knight", "Attended Knight", "Elephant"], their_hand=[theirs],
                     their_lands=2, colours="WUR", lands=3))
    for n, land in enumerate(i for i in t.game.g.bf if t.game.g.obj[i].card.name == "Island" and t.game.g.obj[i].ctl == 1):
        t.game.g.obj[land].card = D.card_named({"Doom Blade": "Swamp", "Travel Preparations": "Forest"}.get(theirs, "Plains"))
    assert t.they(*move) == "stack"


@pytest.mark.parametrize("life, asked", [(4, ""), (5, "blocks")])
def test_an_attack_that_wins_as_it_stands_goes_on_by_itself(life, asked):
    """You were asked what to add to your own attack that had won already (2026-12-24, in Magic)."""
    t = Table(scene := Scene(hand=["Lightning Bolt"], mine=["Kor Skyfisher", "Attended Knight", "Elephant"], theirs=["Vorstclaw"], colours="WR", lands=3))
    scene.g.life[1] = life
    t.do("send_all")
    t.do("go:attack")
    PORT.do(t.game, ("block", ((scene.id("Vorstclaw"), scene.id("Elephant")),)))
    a = t.game.g.ask
    assert (a.window if a is not None and a.kind == "respond" and a.seat == 0 else "") == asked
    assert (t.game.g.over == 0) is not bool(asked)


def test_an_attack_that_grew_after_you_let_it_through_is_asked_about_again():
    t = Theirs(Scene(hand=["Swords to Plowshares"], theirs=["Vorstclaw"], their_hand=["Temur Battle Rage"], their_lands=2, lands=1, life=14))
    for land in [i for i in t.game.g.bf if t.game.g.obj[i].card.name == "Island"]:
        t.game.g.obj[land].card = D.card_named("Mountain")
    t.they("pass")
    assert t.they("attack", "Vorstclaw") == "attack"
    t.do('["pass"]')
    assert t.they("cast", "Temur Battle Rage", "Vorstclaw") == "blocks"


def test_a_spell_is_paid_for_with_the_land_that_a_kicker_can_do_without():
    """Two Islands and three Swamps: Looter il-Kor took a Swamp, and Gatekeeper of Malakir came in without its kicker."""
    s = Scene(hand=["Looter il-Kor", "Gatekeeper of Malakir", "Whirler Rogue"], theirs=["Vorstclaw"], colours="UBUBB", lands=5)
    s.cast("Looter il-Kor").cast("Gatekeeper of Malakir", kick=True)
    assert s.count("Vorstclaw", 1) == 0


def test_who_was_sent_to_attack_may_leave_before_the_attack():
    """A creature already laid out for the attack was given up or blinked, and the other side let it happen: "this card
    broke, so the move was taken back"."""
    for others, hand, use, gone in (
            (("Goblin Bombardment",), (), "Goblin Bombardment", "Mogg Fanatic"),
            ((), ("Ephemerate",), "Cast Ephemerate → your Mogg Fanatic", None)):
        t = Table(Scene(mine=("Mogg Fanatic", "Soul Warden", *others), hand=hand, their_hand=("Into the Roil",), their_lands=2, colours="RW"))
        t.do("send_all")
        t.do(next(i for i, a in t.moves().items() if a.label.startswith(use)))
        if gone:
            t.do(f'["pick","{t.named(gone)}"]')
        while t.game.g.ask.seat == 1:
            assert GAME.port.apply(t.game, PORT.legal(t.game, PORT.decision(t.game))[0]).ok
        assert [lane["attacker"] for lane in t.fight["lanes"]] == [t.named("Soul Warden")], use
        t.do("go:attack")
        assert t.game.g.att == [t.named("Soul Warden")]


def test_the_cards_a_scry_looks_at_are_seen_together_and_settled_with_one_answer():
    """The first was asked about before the second was seen, and which goes on top was a third question."""
    t = Table(Scene(hand=["Faerie Seer"], library=["Island", "Mulldrifter"]).cast("Faerie Seer"))
    while t.board["ask"]["prompt"] != "Scry":
        t.do(next(iter(t.moves())))
    assert [t.board["cards"][i]["name"] for i in t.board["you"]["top"]] == ["Island", "Mulldrifter"]
    assert sorted(m.label for m in t.moves().values()) == [
        "Leave Island on top and put Mulldrifter on the bottom", "Leave Island, then Mulldrifter on top",
        "Leave Mulldrifter on top and put Island on the bottom", "Leave Mulldrifter, then Island on top",
        "Put Island and Mulldrifter on the bottom"]
    for m in t.moves().values():
        assert GAME.heard(t.game, m) == f"Scry: {len(m.targets)} on top, {2 - len(m.targets)} on the bottom"
    t.do("Leave Mulldrifter, then Island on top")
    assert t.board["ask"]["kind"] == "main" and [t.board["cards"][i]["name"] for i in t.board["you"]["top"]] == ["Mulldrifter", "Island"]


def test_two_cards_alike_leave_only_how_many_to_ask():
    t = Table(Scene(hand=["Faerie Seer"], library=["Island", "Island"]).cast("Faerie Seer"))
    while t.board["ask"]["prompt"] != "Scry":
        t.do(next(iter(t.moves())))
    assert [len(m.targets) for m in t.moves().values()] == [2, 1, 0]


@pytest.mark.parametrize("said, top", [(("top", "top", 1), ["Swamp", "Island"]), (("bottom", "top"), ["Swamp", "Plains"])])
def test_a_match_left_at_the_old_question_goes_on(said, top):
    """Before 2026-12-22 the cards were asked about one by one, and a match may have been left there."""
    s = Scene(hand=["Faerie Seer"], library=["Island", "Swamp"]).cast("Faerie Seer")
    looked, ask = s.ask.options[0][1], s.g.ask
    s.g.ask = D.Ask(0, "choice", (("top", looked[0]), ("bottom", looked[0])), "Scry", looked[0], (*ask.resume[:2], ()))
    for word in said:
        s.do(("pick", looked[word] if isinstance(word, int) else next(o for o in s.ask.options if o[0] == word)))
    assert s.ask.kind == "main" and s.names("lib")[:2] == top


def test_both_answers_to_an_explore_stand_by_its_card():
    """Only "Leave it on top" did: the graveyard came up half a second later in a panel over the first."""
    t = Table(Scene(hand=["Merfolk Branchwalker"], library=["Vorstclaw"], colours="G").cast("Merfolk Branchwalker"))
    while t.board["ask"]["prompt"] != "Explore":
        t.do(next(iter(t.moves())))
    assert [(m.placement, m.targets) for m in t.moves().values()] == [("top", tuple(t.board["you"]["top"])), ("grave", tuple(t.board["you"]["top"]))]


def _comes_at_once(card: D.Card) -> bool:
    """Whether a creature can come to the table with this in their turn, or a tapped one stand up, in time to block."""
    said = card.text.lower()
    fast = "Instant" in card.types and "destroy" not in said
    return card.creature and "flash" in card.kw or fast and ("create" in said and "creature token" in said or "return it to the battlefield" in said)


def test_whatever_can_still_come_to_block_is_asked_for_when_they_attack():
    """Spectral Sailor has flash, and the game went on from "they attack" to the blows without a word (2026-12-23)."""
    cards = {name: D.CARDS[name] for name in (*CUBE, *BENCH)}
    late = {name for name, card in cards.items() if _comes_at_once(card)}
    assert late >= {"Spectral Sailor", "Shambleshark", "Briarhorn", "Pestermite", "Restoration Angel", "Raise the Alarm", "Ephemerate"}
    assert [name for name in sorted(late) if "attack" not in cards[name].stops] == []
    assert all("attack" in cards[name].acts[0].stops for name in ("Cemetery Reaper", "Imperious Perfect"))      # a token to block with


def test_a_creature_with_flash_can_meet_their_attack():
    t = Theirs(Scene(hand=["Spectral Sailor"], theirs=["Healer's Hawk"], colours="U", lands=1))
    assert t.they("pass") == ""
    assert t.they("attack", "Healer's Hawk") == "attack"
    t.do("Cast Spectral Sailor")
    t.do(f'guard:{t.named("Spectral Sailor")}>{t.named("Healer\'s Hawk")}')


def test_what_waits_says_what_it_is_aimed_at():
    """A spell on its way stands on the board as its card, and a counterspell named the place it had among the others;
    an ability said only "use its ability"."""
    t = Theirs(Scene(hand=["Mana Leak"], mine=["Kor Skyfisher"], theirs=["Goblin Bombardment", "Vorstclaw"], their_hand=["Soul Warden"], their_lands=1, colours="U"))
    t.game.g.obj[next(i for i in t.game.g.bf if t.game.g.obj[i].card.name == "Island" and t.game.g.obj[i].ctl == 1)].card = D.card_named("Plains")
    assert t.they("cast", "Soul Warden") == "stack"
    leak = next(a for a in t.moves().values() if a.label == "Cast Mana Leak → Soul Warden")
    assert list(leak.targets) == [t.board["stack"][0]["id"]]
    t.do('["pass"]')
    g, heard = t.game.g, []
    g.witness = lambda kind, source, facts: heard.append(view.happening(t.game, 0, kind, source, facts, t.board))
    D.apply(g, next(m for m in D.moves(g) if m[0] == "act" and m[3] == (t.named("Kor Skyfisher"),)))
    D.apply(g, ("pick", t.named("Soul Warden")))        # whom they give up for it
    assert [h.label for h in heard if h.kind == "act"] == ["Goblin Bombardment: use its ability → your Kor Skyfisher"]


def test_a_creature_that_will_not_stand_up_again_shows_it():
    """Glorybringer exerts itself, and nothing on the table said that it stays tapped through its next turn."""
    s = Scene(mine=["Glorybringer"], theirs=["Vorstclaw"], colours="R")
    s.attack("Glorybringer")
    while s.g.ask.kind != "target":
        D.apply(s.g, D.PASS)
    s.do(("pick", s.id("Vorstclaw")))
    t = Table(s)
    assert "stays tapped" in t.board["cards"][t.named("Glorybringer")]["keywords"]


def test_the_first_of_up_to_two_shows_what_it_will_get():
    """Rishkar asks for one creature and then for the other: what the first gets showed only once both were chosen."""
    t = Table(Scene(hand=["Rishkar, Peema Renegade"], mine=["Attended Knight", "Vorstclaw"], colours="G").cast("Rishkar, Peema Renegade"))
    while t.board["ask"]["kind"] != "target":
        t.do(next(iter(t.moves())))
    knight, claw = t.named("Attended Knight"), t.named("Vorstclaw")
    first = next(a for a in t.moves().values() if a.targets == (knight,))
    ahead = t.game.copied()
    ahead.g.quiet = 0
    GAME.hand.apply(ahead, first)
    board = GAME.board(ahead, SEATS[0])
    assert (board["cards"][knight]["power"], board["cards"][claw]["power"], board["ask"]["picked"]) == (3, 7, [knight])
    t.do(first.id)
    assert (t.board["ask"]["picked"], t.board["ask"]["most"], t.board["cards"][knight]["power"]) == ([knight], 2, 2)


def test_a_block_shows_what_the_dead_will_say():
    """At 2 life a Goat before the attacker showed 2 life left and no skull; Blood Artist heard two deaths, and the match was over (2026-12-24)."""
    def blocked(by: str) -> Table:
        t = Table(Scene(mine=(by,), theirs=("Blood Artist", "Llanowar Elves"), colours="W", life=2), attacks="Llanowar Elves")
        t.do(f'guard:{t.named(by)}>{t.named("Llanowar Elves")}')
        return t
    one = blocked("Attended Knight").fight["result"]
    assert (one["you"], one["foe"]) == (1, 21) and "between" not in one, "nobody aims that at themselves"
    both = blocked("Selfless Spirit")
    assert both.fight["result"]["you"] == 0
    both.do("go:block")
    while both.game.g.over is None:
        D.apply(both.game.g, ("pick", "p1") if both.game.g.ask.kind == "target" else D.PASS)
    assert both.game.g.over == 1


def test_an_attack_nobody_can_stop_shows_its_number():
    """Smuggler's Copter asks whether you draw: the copies for the other answer struck unheard, and every arrow of the blow that won said "0-3" (2026-12-24)."""
    t = Table(Scene(hand=("Island", "Plains"), mine=("Smuggler's Copter", "Attended Knight", "Vorstclaw"), their_life=10, colours="WU"))
    t.do("Smuggler's Copter: Crew")
    t.do(f'["pick","{t.named("Attended Knight")}"]')
    t.do("send_all")
    assert sorted(lane["through"] for lane in t.fight["lanes"]) == [3, 7] and all("most" not in lane for lane in t.fight["lanes"])
    assert t.fight["result"]["foe"] == 0 and "between" not in t.fight["result"]


def test_what_stands_beside_a_fight_may_fall_with_it():
    """Perilous Myr's two damage, theirs to aim: who may fall of it has the sign, and your life the range."""
    t = Table(Scene(mine=("Vorstclaw", "Llanowar Elves"), theirs=("Perilous Myr",), colours="G"), attacks="Perilous Myr")
    t.do(f'guard:{t.named("Vorstclaw")}>{t.named("Perilous Myr")}')
    result = t.fight["result"]
    assert result["dies"] == [t.named("Perilous Myr")] and result["maybe"] == [t.named("Llanowar Elves")] and result["between"] == {"you": [18, 20]}


def test_who_is_sent_out_and_comes_back_has_not_died():
    """Brago sends out what it likes and has it back at once: the preview now goes past the blows, to where that happens."""
    t = Table(Scene(mine=("Brago, King Eternal", "Attended Knight"), colours="WU"))
    t.do(f'send:{t.named("Brago, King Eternal")}')
    assert t.fight["result"]["dies"] == [] and t.fight["result"].get("maybe", []) == []


def test_what_is_shown_of_a_fight_is_what_comes():
    """Of sixty matches between quick players with drafted decks: each attack and each block, as it was shown and as it went."""
    from scripts.table.foretold import draft
    fights, wrong = 0, []
    for seed in range(1, 61):
        for shown, came in draft(seed, "quick"):
            fights += 1
            wrong += [(seed, shown.view, said)] if (said := shown.against(*came)) else []
    assert fights > 500 and [w for w in wrong if "killed" in w[2]] == [] and len(wrong) <= fights // 200, wrong


def test_a_ninja_held_over_the_one_he_comes_in_for_shows_the_end_of_his_fight():
    """Critic 9c, 2026-12-24: the look ahead showed the life Soul Warden gave and not the blow, and the arrow of the one he
    comes in for. Over matches of the Ninjas: his lane, both lives and who dies, against what then happens."""
    looked, wrong = 0, []
    for seed in range(1, 25):
        dice = random.Random(seed)
        g = D.new_game((registry.deck_list("UB"), registry.deck_list(dice.choice(sorted(DECKS)))), seed)
        g.log = None
        while g.over is None and g.turn < 24:
            a = g.ask
            swaps = [m for m in D.moves(g) if m[0] == "act" and g.obj[m[1]].card.acts[m[2]].swap] if a.window == "blocks" and a.seat == g.active == 0 else []
            for swap in swaps:
                now = DraftGame(D.clone(g), (0,))
                act = next(x for x in HAND.legal(now, HAND.decision(now)) if x.id == write(swap))
                then = fork(now)
                HAND.redeal(then, SEATS[0], random.Random(1))
                GAME.foresee(then, act, SEATS[0])
                shown = GAME.board(then, SEATS[0])["combat"]
                came, blows = D.clone(g), []
                came.quiet = 0      # they do not answer
                came.witness = lambda kind, _, facts, blows=blows: blows.extend(facts["strikes"]) if kind == "damage" else None
                D.apply(came, swap)
                while came.over is None and came.turn == g.turn and came.ask.kind != "main":
                    D.apply(came, D.PASS if came.ask.kind == "respond" else quick.move(came, dice))
                lane = next(lane for lane in shown["lanes"] if lane["attacker"] == swap[1])
                hits = sum(n for by, to, n in blows if by == swap[1] and to == SEATS[1])
                dead = {i for i in g.bf if view.died(g, came, i)}
                least, most = shown["result"].get("between", {}).get("foe", [shown["result"]["foe"]] * 2)
                looked += 1
                if lane["through"] != hits or not least <= came.life[1] <= most or not set(shown["result"]["dies"]) <= dead:
                    wrong.append((seed, g.turn, g.obj[swap[1]].card.name, lane["through"], hits, shown["result"], came.life))
            D.apply(g, quick.move(g, dice))
    assert looked > 60 and not wrong, (looked, wrong)


def test_a_vehicle_that_came_this_turn_says_so_and_a_tapped_one_asks_for_no_crew():
    """A Copter played and crewed in one turn stood there bright and would not attack; one that had attacked wore the green
    edge in their turn, for a crew that could do nothing (2026-12-24)."""
    t = Table(Scene(hand=("Smuggler's Copter",), mine=("Attended Knight",)))
    t.do("Cast Smuggler's Copter")
    copter = t.named("Smuggler's Copter")
    crew = "Smuggler's Copter: Crew"
    assert t.board["cards"][copter]["sick"] and any(m.label == crew for m in t.moves().values())
    t.game.g.obj[copter].tapped = True
    assert not any(m.label == crew for m in t.moves().values())


@pytest.mark.parametrize("spell, away", [("Banisher Priest", {"held_by": "Banisher Priest"}), ("Flickerwisp", {"returns": "end"}), ("Swords to Plowshares", {})])
def test_what_is_exiled_says_how_long(spell, away):
    """Banisher Priest's target was torn on the page with "It dies of this." (2026-12-24)."""
    t = Table(Scene(hand=(spell,), theirs=("Vorstclaw",), colours="W"))
    it = t.named("Vorstclaw")
    t.do(next(m.id for m in t.moves().values() if m.source == t.named(spell)))
    while it not in t.board["foe"]["exile"]:
        t.do(next((m.id for m in t.moves().values() if it in m.targets), "pass"))
    assert {k: v for k, v in t.board["cards"][it].items() if k in ("held_by", "returns")} == away


@pytest.mark.parametrize("spell, theirs, shows", [("Banisher Priest", ("Vorstclaw", "Shambling Ghast"), False), ("Village Rites", (), True)])
def test_what_is_chosen_on_the_table_says_beforehand_whether_it_turns_up_a_card(spell, theirs, shows):
    """One click chooses it, for Undo takes it back; not where cards are drawn for it (2026-12-24)."""
    t = Table(Scene(hand=(spell,), mine=("Attended Knight", "Soul Warden"), theirs=theirs, colours="WB"))
    t.do(next(m.id for m in t.moves().values() if m.source == t.named(spell)))
    before, asked = fork(t.game), [m for m in t.moves().values() if m.targets]
    assert len(asked) == 2 and {m.chance for m in asked} == {shows}
    t.do(asked[0].id)
    assert GAME.shows(before, t.game, SEATS[0], asked[0]) is shows


def test_a_spell_on_the_stack_says_all_that_was_chosen_as_it_was_cast():
    """Reported 2026-12-24 in Magic: the X an answer hangs on, a kicker and a mode stood nowhere."""
    def cast(name: str, *at: str, **how: Any) -> tuple[Table, dict[str, Any]]:
        s = Scene(hand=[name], their_hand=["Mana Leak"], their_lands=2, mine=["Attended Knight"], theirs=["Vorstclaw"], colours="WRUBG", lands=15)
        t = Table(s.cast(name, *at, **how))        # and they are asked whether they counter it
        item = t.board["stack"][0]
        assert item["text"] == t.board["cards"][item["card"]]["text"]
        return t, t.board["cards"][item["card"]]

    _, fire = cast("Banefire", "them", x=6)
    assert (fire["cost"], fire["printed"]) == ("{6}{R}", "{X}{R}")
    assert fire["text"] == "Banefire deals 6 damage to any target.\nThis spell can't be countered and the damage can't be prevented."
    assert cast("Banefire", "them", x=3)[1]["text"] == "Banefire deals 3 damage to any target."
    t, walker = cast("Hangarback Walker", x=2)
    assert (walker["cost"], walker["power"], walker["toughness"]) == ("{4}", *t.scene.size("Hangarback Walker"))
    for kick, n in ((False, 2), (True, 5)):
        assert cast("Vicious Offering", "Vorstclaw", kick=kick)[1]["text"] == f"Target creature gets -{n}/-{n} until end of turn."
    assert cast("Selesnya Charm", mode=2)[1]["text"] == "Create a 2/2 white Knight creature token with vigilance."


def test_no_card_on_the_stack_leaves_open_what_was_chosen_as_it_was_cast():
    for name in CUBE:
        card = D.card_named(name)
        for paid in (True, False) if card.kicker is not None else ():
            assert "kick" not in as_cast(card.text, None, paid).lower(), name
        if card.cost.x:
            assert "X" not in as_cast(card.text, 3).split("When")[0], name


def test_who_keeps_a_card_in_exile_shows_it():
    t = Table(Scene(hand=["Banisher Priest"], theirs=("Wall of Omens",), colours="W").cast("Banisher Priest"))
    while t.board["ask"]["kind"] != "main":
        t.do(next(iter(t.moves())))
    priest = t.board["cards"][t.named("Banisher Priest")]
    assert priest["held"] == [t.named("Wall of Omens")] == t.board["foe"]["exile"]


@pytest.mark.parametrize("name, mine, hand, colours, least, some, more", [
    ("Verdurous Gearhulk", ["Conclave Mentor"], (), "G", 1, 4, 1),
    ("Faithless Looting", [], ("Fling", "Lightning Bolt", "Mogg Fanatic"), "R", 1, 2, 0),
    ("Rishkar, Peema Renegade", ["Conclave Mentor"], (), "G", 0, 2, 1),
])
def test_what_takes_several_answers_is_one_question(name, mine, hand, colours, least, some, more):
    """Verdurous Gearhulk asked four times where one counter goes (2026-12-24)."""
    s = Scene(hand=[name, *hand], mine=mine, colours=colours).cast(name)
    t, got = Table(s), []
    for k in range(some):
        ask = t.board["ask"]
        assert (ask["least"], ask["lay"]) == (least, {"of": some, "got": got, "again": name == "Verdurous Gearhulk", "more": more})
        assert ask["picked"] == ([] if ask["lay"]["again"] else got)
        got = got + [next(a for a in t.moves().values() if a.targets and (ask["lay"]["again"] or a.targets[0] not in got)).targets[0]]
        assert t.board["you"]["graveyard"] == [], "nothing is thrown away before all of it is chosen"
        D.apply(t.game.g, ("pick", got[-1]))
    assert (t.board["ask"] or {}).get("lay") is None


def test_a_hand_too_large_and_a_hand_drawn_anew_ask_once():
    s = Scene(hand=["Fling"] * 4 + ["Lightning Bolt"] * 5)
    D.apply(s.g, D.PASS)
    while s.g.ask.kind != "choice":
        s.end() if s.g.ask.seat == 0 and s.g.ask.kind == "main" else D.apply(s.g, D.PASS)
    first, second = s.g.ask.options[0], s.g.ask.options[-1]
    assert (s.g.ask.of, s.g.ask.got) == (2, ())
    D.apply(s.g, ("pick", first))
    assert (s.g.ask.of, s.g.ask.got, len(s.g.hand[0])) == (2, (first,), 9) and first not in s.g.ask.options
    D.apply(s.g, ("pick", second))
    assert s.g.grave[0] == [first, second] and len(s.g.hand[0]) == 7


def test_what_is_alike_is_not_asked_for_and_a_second_land_of_a_name_can_be_found():
    s = Scene(mine=["Whirler Rogue", "Thopter", "Thopter"], colours="U")
    s.g.obj[s.id("Thopter")].plus = 0
    act = next(m for m in D.moves(s.g) if m[0] == "act" and m[1] == s.id("Whirler Rogue"))
    D.apply(s.g, act)
    assert all(s.g.obj[s.id(n)].tapped for n in ("Thopter", "Thopter#2"))
    h = Scene(mine=["Burnished Hart"], library=("Island", "Island", "Plains"), colours="W")
    D.apply(h.g, next(m for m in D.moves(h.g) if m[0] == "act" and m[1] == h.id("Burnished Hart")))
    h._unblocked()
    while h.g.ask.kind != "choice":
        D.apply(h.g, D.PASS)
    islands = [i for i in h.g.ask.options if h.g.obj[i].card.name == "Island"]
    assert len(islands) == 2 and h.g.ask.of == 2
    for i in islands:
        D.apply(h.g, ("pick", i))
    assert all(h.g.obj[i].zone == "bf" and h.g.obj[i].tapped for i in islands)


def test_a_creature_nobody_cast_is_held_up_before_it_stands_there():
    """Reported 2026-12-24 of Magic, whose steps the draft shares: what a spell brought in stood there unread."""
    t = Table(Scene(hand=("Reanimate", "Phyrexian Rager"), grave=("Vorstclaw",), theirs=("Hypnotic Specter",), colours="B"))
    assert not any(h.beats for h in t.do("Cast Phyrexian Rager")), "it was read as a spell"
    told = t.do("Cast Reanimate → Vorstclaw in your graveyard")
    assert [(h.kind, [b["kind"] for b in h.beats], h.beats[-1]["shows"]) for h in told if h.beats] == [("resolve", ["falls", "comes"], t.named("Vorstclaw"))]
