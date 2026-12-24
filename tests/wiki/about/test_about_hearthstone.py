"""What the wiki of Nine Fires says of cards in the middle of a match (`src/wiki/about/hearthstone.py`), played on the core."""
from __future__ import annotations

import re
from pathlib import Path

import pytest

from src.cards.hearth.decks import LISTS
from src.engine.hearthstone_core import BOARD_MAX, CARDS, DRAWS, HEARTH_MAX, KEYWORDS, LATE_FIRE, LIFE, MINION, OPENING, Game, Minion, Move
from src.table.games.hearthstone import _taken_back
from src.wiki import about
from src.wiki.about.hearthstone import GLOW, GLOWS, HEROES, HIT_ALL, RULES, SERVED, USE, falls_to, fire
from tests.table.test_hearthstone import hold, lay, stand, table
from tests.wiki.about.played import PLAYED, asked_out_of_turn, plays

SAID = {(a.card, a.ask): a.answer for a in about.read("hearthstone")}
KEY = {d.name: d.key for d in CARDS.values()}
END = Move("end")


class At:
    """A turn of mine with these cards about: my hand, my stones and minions, and theirs."""

    def __init__(self, mine: str = "Mage", theirs: str = "Warrior", hand: str = "", fire: str = "", side: str = "", their_fire: str = "", their_side: str = "", mana: int = 10, down: str = "", their_down: str = ""):
        game, self.me, self.foe = table(mine, theirs)
        self.g: Game = game.core
        self.s, self.t = self.g.sides[self.me], self.g.sides[self.foe]
        self.ids: dict[str, int] = {}
        for keys, put in ((hand, lambda k: hold(game, self.me, *k)), (fire, lambda k: lay(game, self.me, *k)), (side, lambda k: [stand(game, self.me, x) for x in k]), (down, lambda k: lay(game, self.me, *k, down=True)),
                          (their_fire, lambda k: lay(game, self.foe, *k)), (their_side, lambda k: [stand(game, self.foe, x) for x in k]), (their_down, lambda k: lay(game, self.foe, *k, down=True))):
            k = keys.split()
            for key, id in zip(k, put(k)):
                self.ids.setdefault(("their " if key in self.ids else "") + key, id)
        for side in (self.s, self.t):
            side.deck = [self.g.make("treant") for _ in range(20)]
        self.s.mana = mana
        self.s.life = self.t.life = LIFE

    def id(self, what: str | int) -> int:
        return {"": 0, "hero": self.t.hero_id, "me": self.s.hero_id}.get(what, self.ids.get(what, what))

    def do(self, kind: str, src: str | int = "", target: str | int = "", option: int = -1) -> "At":
        moves = [m for m in self.g.legal() if m.kind == kind and (not self.id(src) or m.src == self.id(src)) and (target == "" or m.target == self.id(target)) and (option < 0 or m.option == option)]
        assert moves, (kind, src, target, self.g.ask)
        self.g.do(moves[0])
        return self

    def can(self, kind: str, src: str | int = "", target: str | int = "") -> bool:
        return any(m.kind == kind and (not self.id(src) or m.src == self.id(src)) and (target == "" or m.target == self.id(target)) for m in self.g.legal())

    def pick(self, what: str | int) -> "At":
        self.g.do(Move("pick", self.id(what)))
        return self

    def end(self, n: int = 1) -> "At":
        for _ in range(n):
            self.g.do(END)
        return self

    def see(self, what: str | int) -> Minion | None:
        return self.g.minion(self.id(what))[1]

    def mine(self) -> list[str]:
        return [m.key for m in self.s.board]

    def yours(self) -> list[str]:
        return [m.key for m in self.t.board]

    def cost(self, key: str) -> int:
        return next(self.g.cost(self.me, c) for c in [*self.s.hand, *(x.card for x in self.s.hearth)] if c.key == key)

    def deck(self, *keys: str) -> "At":
        """These come next, the last first."""
        self.s.deck += [self.g.make(k) for k in keys]
        return self


# ---------------------------------------------------------------- what is made for every card
@pytest.mark.parametrize("d", SERVED, ids=lambda d: d.name)
def test_what_is_said_of_every_card_is_so(d):
    said = " ".join(a for (name, ask), a in SAID.items() if name == d.name)
    if d.is_trap:
        assert not At("Hunter", hand=d.key).can("play") and not re.search(r"\{", said)
        return
    kind, _ = fire(d)
    assert (kind == "Ember") == (d.ember is not None) and (kind == "Glow") == (d.glow is not None or d.glow_aura is not None), d.name
    assert (d.key in GLOW) == (kind == "Glow" and bool(re.search(r"Glow: (They|The same)", d.text)))
    a = At(d.cls if d.cls != "Neutral" else "Mage", fire=d.key, their_side="old_river", mana=9)
    a.end(6)
    cost = max(0, d.cost - 3 * d.mellow)
    assert (f"three turns it costs {cost or 'nothing'}") in said and next(x.card.less for x in a.s.hearth if x.card.key == d.key) == d.cost - cost
    if d.kind == MINION and not d.options:
        a = At(hand=d.key, fire="powder_keg", their_side="old_river", mana=99)
        a.do("play", d.key)
        while a.g.ask:
            a.g.do(a.g.legal()[-1])
        [m] = [x for x in a.s.board if x.id == a.id(d.key)] or [None]
        if m is None or m.key != d.key or d.key == "anvil_brute":
            return
        assert (f"It can attack in the turn it comes." in said) == a.can("attack", d.key, "hero") or a.can("attack", d.key) or d.key == "horned_king"
        assert ("It can attack from your next turn on." in said) == (not a.can("attack", d.key))


@pytest.mark.parametrize("d", [d for d in SERVED if d.kind == MINION], ids=lambda d: d.name)
def test_what_beats_a_minion_does(d):
    said = SAID[d.name, f"What beats {d.name}?"]
    named = re.findall(r"\[([^]]+)\]", said.split("One card gets rid of it: ")[1].split(".")[0])
    assert named and all(falls_to(CARDS[KEY[n]], d) for n in named)
    if "[Lay Down Arms]" in said:
        a = At("Paladin", hand="lay_down_arms", their_side=d.key)
        a.see(d.key).hp = a.see(d.key).hp or 5
        a.do("play", "lay_down_arms", d.key)
        assert (a.see(d.key).atk, a.see(d.key).hp) == (1, 1)
        a = At("Warrior", hand="finishing_cut", their_side=d.key)
        a.see(d.key).hp, a.see(d.key).top = 1, 2
        assert a.do("play", "finishing_cut", d.key).see(d.key) is None
    if "a stone in their hearth" in said:
        a = At("Priest", hand="last_rites", their_side=d.key).do("play", "last_rites", d.key)
        assert [x.card.key for x in a.t.hearth] == [d.key]
    assert (d.dies is not None) == ("Frog" in said.split("once it is hurt.")[-1] and "dies" in said.split("rid of it")[1])


def test_the_traps_are_got_past_as_the_wiki_says():
    a = At("Paladin", "Hunter", side="retainer old_river banner_bearer", their_down="snare")
    a.do("attack", "retainer", "hero")
    assert a.t.life == LIFE and "retainer" not in a.mine() and not a.t.hearth[0].down
    a.do("attack", "old_river", "hero")
    assert a.t.life < LIFE
    a = At("Rogue", "Hunter", their_down="snare")
    a.g.equip(a.me, a.g.make("dagger"))
    a.do("attack", "me", "hero")
    assert a.t.hearth[0].down
    a = At("Rogue", "Hunter", side="twin_knives", their_down="snare").do("attack", "twin_knives", "hero")
    assert a.cost("twin_knives") == CARDS["twin_knives"].cost + 2
    a = At("Rogue", "Hunter", side="twin_knives pit_lord", their_side="beetle_keeper", their_down="powder_keg").do("attack", "twin_knives", "beetle_keeper")
    assert a.t.hearth[0].down
    a.do("attack", "pit_lord", "hero")
    assert a.see("pit_lord").hp == 4 and a.s.life == LIFE - 2 and a.t.life == LIFE - 6
    a = At("Rogue", "Hunter", side="twin_knives pit_lord", their_side="beetle_keeper", their_down="ambush").do("attack", "twin_knives", "hero")
    assert a.t.hearth[0].down
    a.do("attack", "pit_lord", "beetle_keeper")
    assert a.yours() == ["hound", "hound"]
    a = At("Paladin", "Hunter", hand="silver_lancer field_marshal", their_down="jaws", mana=20).do("power")
    assert a.t.hearth[0].down
    a.do("play", "silver_lancer")
    assert a.see("silver_lancer").hp == 1 and not a.t.hearth[0].down
    assert a.do("play", "field_marshal").see("field_marshal").hp == 5
    for trap in ("snare", "powder_keg", "ambush", "jaws"):
        a = At("Mage", "Hunter", hand="stone_breaker", their_down=trap).do("play", "stone_breaker")
        assert not a.t.hearth and a.t.grave[-1].key == trap


def test_what_is_said_of_a_hero_is_what_its_guide_says():
    for cls, (keep, back, burn, plan) in HEROES.items():
        guide = (Path(__file__).parents[3] / f"src/table/guides/hearthstone/{cls.lower()}.md").read_text()
        kept = guide.split("## What to keep")[1].split("##")[0]
        served = {d.name for d in SERVED if d.key in LISTS[cls]}
        assert {*keep, *back} <= served and all(n in kept for n in (*keep, *back)), cls
        assert set(burn) <= served and all(n in guide or CARDS[KEY[n]].is_trap for n in burn), cls
        assert set(re.findall(r"\[([^]]+)\]", plan)) <= served, cls
        assert set(re.findall(r"\[([^]]+)\]", USE[cls])) <= served, cls


def test_what_hits_all_minions_is_said_by_the_core():
    for name, n in (("Rising Tide", 4), ("Break of Day", 2), ("Black Storm", 3), ("Red Sky Dragon", 3), ("Everything Burns", 3)):
        assert f"with {n + 1} Health or more live" in SAID[name, f"How do I play against {name}?"]
    assert not any(ask == "How do I play against Falling Star?" for _, ask in SAID)


# ---------------------------------------------------------------- what is written
def test_every_rule_that_is_written_is_played():
    written = {ask for _, ask, *_ in RULES}
    assert written == PLAYED["hearthstone"], (written - PLAYED["hearthstone"], PLAYED["hearthstone"] - written)


@plays("hearthstone", "Is a card gone for good when I burn it?", "Can I burn two cards in one turn?", "Can I burn a card and take one back in the same turn?", "How many cards can I take back in one turn?", "Does a card stay cheap when I burn it again?", "What if Hearth Keeper dies?")
def test_in_and_out_of_the_hearth():
    a = At(hand="old_river falling_star echo").do("burn", "old_river")
    assert not a.can("burn") and not a.can("take")
    a.end(2).do("take", "old_river")
    assert a.cost("old_river") == 8 and not a.can("burn")
    a.end(2).do("burn", "old_river").end(2)
    assert a.cost("old_river") == 6
    a = At(hand="old_river falling_star hearth_keeper lantern_goblin", fire="cloud_reader").do("burn", "old_river").do("play", "hearth_keeper")
    assert a.can("take") and a.can("burn")
    a.do("take", "cloud_reader")
    assert not a.can("burn")
    a = At(hand="old_river falling_star lantern_goblin cloud_reader", side="hearth_keeper hearth_keeper").do("burn", "old_river").do("burn", "falling_star")
    assert a.can("burn")
    a = At(hand="old_river falling_star", side="hearth_keeper").do("burn", "old_river")
    a.g.destroy(a.id("hearth_keeper")), a.g.settle()
    assert not a.can("burn")
    assert not At(fire="cloud_reader falling_star", side="hearth_keeper").do("take", "cloud_reader").can("take")
    a = At("Rogue", hand="sleight grandmaster coal_thrower", fire="old_river falling_star lantern_goblin shade twin_knives echo " + "retainer " * 3, mana=9).do("take", "echo").do("power", "", "shade")
    a.do("play", "sleight", "falling_star").pick("lantern_goblin").pick("coal_thrower").pick("me")
    a.s.mana = 9
    a.do("play", "grandmaster").pick("twin_knives").pick("old_river")
    assert a.g.ask is None and a.s.taken == 6
    a = At("Rogue", hand="old_river falling_star", fire="cloud_reader").do("burn", "old_river").do("power")
    assert a.can("burn")
    a = At(hand="star_charts old_river falling_star", mana=9).do("play", "star_charts").pick("falling_star")
    assert a.can("burn", "old_river")
    a = At(their_side="pit_lord")
    a.g.bounce(a.id("pit_lord"))
    assert a.t.hand[-1].less == 0


@plays("hearthstone", "The first turn: everything is too expensive. What can I do?", "When does my deck run out?")
def test_the_first_turn_and_the_last():
    a = At()
    assert a.g.mana_next(a.foe) == 2
    for opening, turns in ((OPENING[0], 13), (OPENING[1], 12)):
        assert (30 - opening) / DRAWS == turns
    a = At(fire="echo cloud_reader")
    a.s.deck = []
    a.end(2)
    assert [c.key for c in a.s.hand] == ["echo", "cloud_reader"] and a.s.life == LIFE
    a.s.hand = []
    a.end(2)
    assert a.s.life == LIFE - 3
    a = At(hand="old_river", mana=1).do("burn", "old_river")
    assert a.s.mana == 2


@plays("hearthstone", "How can their large minion be so cheap?", "Why does Ember Mountain cost 1 more when I take it back?")
def test_what_makes_a_card_cheap():
    a = At(fire="ember_mountain echo echo cloud_reader")
    on_the_stone = _taken_back(a.g, a.me, a.s.hearth[0].card)
    assert a.cost("ember_mountain") == 7
    a.do("take", "ember_mountain")
    assert on_the_stone == 8 and a.cost("ember_mountain") == 8
    a = At(hand="ember_mountain moon_queen", fire="echo echo cloud_reader")
    assert a.cost("ember_mountain") == 8 and a.cost("moon_queen") == 7


@plays("hearthstone", "Do their Glows help me, or mine them?", "Do two of the same Glow count twice?")
def test_glows():
    a = At("Paladin", "Paladin", hand="stone_breaker", their_fire="banner_bearer", side="retainer")
    assert a.g.attack_of(a.me, a.see("retainer")) == 1
    a.g.summon(a.foe, "retainer")
    assert a.g.attack_of(a.foe, a.t.board[0]) == 2
    a.do("play", "stone_breaker")
    assert a.g.attack_of(a.foe, a.t.board[0]) == 1
    a = At("Paladin", fire="banner_bearer banner_bearer drill_captain drill_captain cloud_reader cloud_reader forest_kirin forest_kirin", hand="old_river")
    a.do("power")
    assert a.g.attack_of(a.me, a.s.board[0]) == 3 and a.s.board[0].hp == 3 and a.g.spell_damage(a.me) == 2 and a.cost("old_river") == 6
    a = At("Shaman", fire="sun_shaman sun_shaman echo echo")
    a.g.dim_next(a.me, 3)
    assert a.s.dim == 1
    a = At("Paladin", fire="castle_lord castle_lord candle_priestess candle_priestess")
    a.end(2)
    assert a.mine() == ["retainer"] * 2
    assert len(a.do("power").mine()) == 4


@plays("hearthstone", "When do my Traps go off?", "What is the safest way to attack into Traps?")
def test_traps_in_general():
    a = At("Hunter", side="blade_rat hound", hand="pack_leader", down="snare jaws ambush powder_keg", their_side="beetle_keeper", their_down="")
    a.do("attack", "blade_rat", "hero").do("play", "pack_leader")
    assert all(x.down for x in a.s.hearth)
    a.end()
    a.g.do(next(m for m in a.g.legal() if m.kind == "attack" and m.target == a.s.hero_id))
    assert [x.down for x in a.s.hearth] == [False, True, True, False]
    test_the_traps_are_got_past_as_the_wiki_says()


@plays("hearthstone", "Why is my hero power grey?", "What makes Call a Retainer cheaper?", "What is the Rogue's hero power good for?")
def test_hero_powers():
    assert CARDS["Paladin"].cost == 3 and len(GLOWS) == 6
    a = At("Paladin", fire="banner_bearer drill_captain fox_guard", mana=0).do("power")
    assert a.mine() == ["retainer"] and not a.can("power")
    a = At("Paladin", side="retainer " * BOARD_MAX)
    assert not a.can("power") and not At("Shaman", side="retainer " * BOARD_MAX).can("power")
    assert not At("Rogue").can("power") and not At("Rogue", fire="shade", hand="echo " * 10).can("power")
    a = At("Rogue", hand="strike_force", fire="old_river", mana=1).do("power").do("burn", "strike_force")
    assert a.mine() == ["shade"] and a.s.mana == 1 and a.can("burn")


@plays("hearthstone", "Why can't the minion I just played attack?")
def test_who_attacks_at_once():
    a = At(hand="cloud_reader silver_lancer spirit_steed", their_side="beetle_keeper", mana=30)
    for key in ("cloud_reader", "silver_lancer", "spirit_steed"):
        a.do("play", key)
    assert [(a.can("attack", k, "hero"), a.can("attack", k, "beetle_keeper")) for k in ("cloud_reader", "silver_lancer", "spirit_steed")] == [(False, False), (False, True), (True, True)]


@plays("hearthstone", "Why was their hero healed when I attacked?", "How do I get past a large minion with Taunt?", "Does Mercy Turned work with Morning Star?")
def test_morning_star():
    for mine, healed in (("pit_lord", 7), ("silver_lancer", 0)):
        a = At(side=mine, their_side="morning_star")
        a.t.life = 10
        a.do("attack", mine, "morning_star")
        assert a.t.life == 10 + healed
    a = At("Paladin", side="morning_star mercy_turned")
    a.s.life = 26
    a.do("attack", "morning_star", "hero")
    assert a.t.life == LIFE - 7 - 4
    for key, cls in (("last_rites", "Priest"), ("smoke_bomb", "Rogue"), ("whisper", "Priest"), ("frog_song", "Shaman"), ("lay_down_arms", "Paladin")):
        a = At(cls, hand=key, side="twin_knives", their_side="morning_star").do("play", key, "morning_star")
        assert a.can("attack", "twin_knives", "hero") == (key not in ("frog_song", "lay_down_arms"))
    a = At("Hunter", their_side="morning_star").do("power")
    assert a.t.life == LIFE - 2


@plays("hearthstone", "Does Jaws hit a minion that another card brings?")
def test_jaws_and_what_another_card_brings():
    for cls, hand in (("Paladin", "muster"), ("Hunter", "loose_the_hounds")):
        a = At(cls, "Hunter", hand=hand, their_side="beetle_keeper", their_down="jaws").do("play", hand)
        assert a.mine() and a.t.hearth[0].down
    a = At("Paladin", "Hunter", hand="sworn_brothers", their_down="jaws").do("play", "sworn_brothers")
    assert a.see("sworn_brothers").hp == 3 and not a.see("sworn_brothers").kw & KEYWORDS["Shield"] and a.s.board[1].kw & KEYWORDS["Shield"]


@plays("hearthstone", "Does the minion still hit when Snare sends it back?", "What if Snare and Ambush both wait for the attack?", "Am I still hit when Powder Keg kills the attacker?", "Do the Hounds of Ambush take the attack for my minion?")
def test_traps_at_one_attack():
    a = At("Paladin", "Hunter", side="pit_lord", their_down="snare")
    a.g.buff(a.see("pit_lord"), 4, 4)
    a.do("attack", "pit_lord", "hero")
    assert a.t.life == LIFE and a.cost("pit_lord") == 6 and a.s.hand[-1].atk == 0
    for traps in ("snare ambush", "ambush snare"):
        a = At("Rogue", "Hunter", side="twin_knives", their_side="beetle_keeper", their_down=traps).do("attack", "twin_knives", "beetle_keeper")
        assert a.yours() == ["beetle_keeper", "hound", "hound"] and a.mine() == [] and a.s.hand[-1].key == "twin_knives"
    for traps in ("snare powder_keg", "powder_keg snare"):
        a = At("Rogue", "Hunter", side="pit_lord twin_knives", their_down=traps).do("attack", "pit_lord", "hero")
        assert a.see("twin_knives").hp == 1 and a.s.life == LIFE - 2 and a.s.hand[-1].key == "pit_lord" and a.t.life == LIFE
    a = At("Rogue", "Hunter", side="blade_rat pit_lord", their_down="powder_keg").do("attack", "blade_rat", "hero")
    assert a.t.life == LIFE and a.mine() == ["pit_lord"]
    a = At("Rogue", "Hunter", side="pit_lord", their_down="powder_keg").do("attack", "pit_lord", "hero")
    assert a.t.life == LIFE - 6
    a = At("Rogue", "Hunter", side="pit_lord", their_side="beetle_keeper", their_down="ambush").do("attack", "pit_lord", "beetle_keeper")
    assert a.yours() == ["hound", "hound"]
    a = At("Rogue", "Hunter", side="pit_lord", their_side="beetle_keeper " * BOARD_MAX, their_down="ambush").do("attack", "pit_lord", "beetle_keeper")
    assert a.t.hearth[0].down


@plays("hearthstone", "Which Traps can Patient Trapper and The Old Tracker set again?", "Which Trap does Beetle Keeper bring?")
def test_traps_again():
    a = At("Hunter", hand="trapper old_tracker", fire="snare jaws ambush", down="powder_keg", mana=20).do("play", "trapper", "jaws")
    assert [x.down for x in a.s.hearth] == [False, True, False, True]
    a.do("play", "old_tracker")
    assert all(x.down for x in a.s.hearth)
    a = At("Hunter", hand="trapper", fire="blade_rat").do("play", "trapper")
    assert a.mine() == ["trapper"]
    a = At("Hunter", side="beetle_keeper").deck("jaws", "echo")
    a.g.destroy(a.id("beetle_keeper")), a.g.settle()
    assert [x.down and x.card.d.is_trap for x in a.s.hearth] == [True]
    a = At("Mage", side="beetle_keeper")
    a.g.destroy(a.id("beetle_keeper")), a.g.settle()
    assert not a.s.hearth


@plays("hearthstone", "How often can Chain Fang attack?", "Which minions are Beasts?")
def test_beasts():
    a = At("Hunter", side="red_hunter", their_side="hound retainer coal_thrower mercy_turned")
    for key in ("hound", "retainer", "coal_thrower"):
        a.do("attack", "red_hunter", key)
    assert a.see("red_hunter").hp == 1 and a.yours() == ["mercy_turned"]
    a = At("Hunter", side="red_hunter", their_side="hound").do("attack", "red_hunter", "hero")
    assert not a.can("attack")
    beasts = {d.name for d in CARDS.values() if d.tribe == "Beast"}
    said = SAID["Old Fox", "Which minions are Beasts?"]
    assert {n for n in re.findall(r"\[([^]]+)\]", said)} - {"Aimed Shot"} == beasts
    a = At("Hunter", side="pack_leader hound pack_leader")
    assert a.g.attack_of(a.me, a.see("hound")) == 3
    for side, dealt in (("hound", 5), ("trapper", 3)):
        assert At("Hunter", hand="aimed_shot", side=side).do("play", "aimed_shot", "hero").t.life == LIFE - dealt


@plays("hearthstone", "Does Cloud Reader make Embers stronger?", "Cloud Reader: on the table or in the hearth?", "What does Storm Spirit make stronger?")
def test_spells_that_deal_more():
    for key in ("moon_spark", "echo", "falling_star", "red_sky_dragon", "coal_thrower"):
        hurt = []
        for fire in ("", "cloud_reader"):
            a = At(hand=key, fire=fire)
            a.do("burn", key, "hero" if CARDS[key].ember_target else "")
            hurt.append(LIFE - a.t.life)
        assert hurt[0] == hurt[1] > 0, key
    assert LIFE - At("Shaman", hand="thunder_bolt", fire="cloud_reader").do("burn", "thunder_bolt", "hero").t.life == 4
    assert LIFE - At("Mage", fire="cloud_reader").do("power", "", "hero").t.life == 1
    assert LIFE - At("Mage", hand="falling_star", fire="cloud_reader cloud_reader", side="cloud_reader").do("play", "falling_star", "hero").t.life == 9
    a = At("Shaman", hand="black_storm", side="storm_spirit storm_spirit", their_side="morning_star pit_lord").do("play", "black_storm")
    assert (a.see("morning_star").hp, a.see("pit_lord").hp) == (4, 1)


@plays("hearthstone", "What does Mirror Twin do with Star Charts and Echo?", "Should I burn before or after I play Mirror Twin?", "What can I use Echo on?", "Does Star Charts use up my burn of the turn?", "Does Sky Dancer count each card I burn?")
def test_embers_again():
    a = At(hand="star_charts falling_star echo old_river", side="mirror_twin").do("play", "star_charts").pick("falling_star")
    assert a.t.life == LIFE - 6
    a.do("play", "echo", "falling_star")
    assert a.t.life == LIFE - 10 and a.can("burn", "old_river") and "falling_star" in [x.card.key for x in a.s.hearth]
    assert At(hand="falling_star", side="mirror_twin mirror_twin").do("burn", "falling_star").t.life == LIFE - 6
    assert At(hand="falling_star", fire="mirror_twin").do("burn", "falling_star").t.life == LIFE - 2
    a = At(hand="echo", fire="moon_spark", their_side="coal_thrower").do("play", "echo", "moon_spark")
    assert a.g.ask and a.pick("coal_thrower").yours() == []
    assert not At(hand="echo", fire="old_river").can("play") and not At(hand="star_charts").can("play")
    a = At(hand="star_charts old_river lantern_goblin", side="sky_dancer hearth_keeper").do("play", "star_charts").pick("old_river")
    assert a.t.life == LIFE - 3
    a.do("burn", "lantern_goblin")
    assert a.t.life == LIFE - 6
    assert At(hand="old_river", fire="sky_dancer").do("burn", "old_river").t.life == LIFE


@plays("hearthstone", "What does Scroll Keeper copy?", "What does The Moon Queen repeat?", "What does Moonlit Warden freeze?")
def test_the_mages_large_ones():
    a = At(hand="scroll_keeper", fire="falling_star old_river").do("play", "scroll_keeper", "falling_star")
    assert a.cost("falling_star") == 1 and len(a.s.hearth) == 2
    a = At(hand="scroll_keeper", fire="rising_tide")
    a.g.ripen(a.me, 6), a.do("play", "scroll_keeper")
    assert a.s.hand[-1].less == 3
    a = At(hand="moon_queen", fire="falling_star falling_star old_river", side="mirror_twin")
    assert a.cost("moon_queen") == 7
    a.do("play", "moon_queen")
    assert a.t.life == LIFE - 8
    a.g.destroy(a.id("moon_queen")), a.g.settle()
    assert a.s.hearth[-1].card.key == "moon_queen"
    a = At(side="moonlit_warden", their_side="pit_lord").do("attack", "moonlit_warden", "pit_lord").end()
    assert not a.can("attack")
    a = At(side="moonlit_warden").do("attack", "moonlit_warden", "hero")
    assert a.t.hero_frozen
    a = At(their_side="moonlit_warden", side="pit_lord").do("attack", "pit_lord", "moonlit_warden")
    assert a.see("pit_lord").frozen
    a = At(hand="rising_tide", fire="moonlit_warden", their_side="pit_lord").do("burn", "rising_tide")
    assert a.see("pit_lord").frozen
    a = At(hand="falling_star", fire="moonlit_warden").do("burn", "falling_star")
    assert not a.t.hero_frozen


@plays("hearthstone", "Muster or Drill Captain first?", "Banner Bearer: on the table or in the hearth?", "Why can't my Retainers attack after I burned The Field Marshal?", "The Field Marshal: on the table or in the hearth?", "Which Retainers do my Glows help?",
       "Does Loyal Hound grow with each Retainer?")
def test_retainers():
    def grown(*steps: str) -> tuple[int, int]:
        a = At("Paladin", hand="muster drill_captain", mana=20)
        for step in steps:
            a.do(*step.split())
        m = next(x for x in a.s.board if x.key == "retainer")
        return m.atk, m.hp

    assert grown("play muster", "play drill_captain") == (2, 2) and grown("play drill_captain", "play muster") == (1, 1)
    assert grown("burn drill_captain", "play muster") == (1, 2) and grown("play muster", "burn drill_captain") == (1, 1)
    a = At("Paladin", hand="banner_bearer", side="retainer loyal_hound").do("burn", "banner_bearer")
    assert [a.g.attack_of(a.me, m) for m in a.s.board] == [2, 1]
    a = At("Paladin", side="retainer loyal_hound banner_bearer")
    assert [a.g.attack_of(a.me, m) for m in a.s.board] == [2, 2, 2]
    for how, shield in (("burn", 0), ("play", KEYWORDS["Shield"])):
        a = At("Paladin", hand="field_marshal", their_side="beetle_keeper", mana=20).do("power")
        old = a.s.board[0]
        a.do(how, "field_marshal")
        a.g.summon(a.me, "retainer")
        new = a.s.board[-1]
        assert not a.can("attack", old.id) and a.can("attack", new.id, "beetle_keeper") and not a.can("attack", new.id, "hero") and new.kw & KEYWORDS["Shield"] == shield
    a = At("Paladin", hand="muster", side="loyal_hound").do("play", "muster")
    assert (a.see("loyal_hound").atk, a.see("loyal_hound").hp) == (4, 5)


@plays("hearthstone", "When does Candle Priestess call the two Retainers?", "Who gets a Shield from Lord of the Castle?", "Take Lord of the Castle back now, or wait until he is cheaper?", "Does the copy of Sworn Brothers have a Shield too?")
def test_the_castle():
    a = At("Paladin", fire="candle_priestess")
    a.end()
    assert a.mine() == []
    a.end()
    assert a.mine() == ["retainer"] * 2
    a.end(2)
    assert a.mine() == ["retainer"] * 2
    a = At("Paladin", hand="castle_lord", side="retainer loyal_hound").do("play", "castle_lord")
    assert len(a.mine()) == BOARD_MAX and all(bool(m.kw & KEYWORDS["Shield"]) == (m.key == "retainer") for m in a.s.board)
    a = At("Paladin", fire="castle_lord banner_bearer")
    now = a.g.mana_next(a.me)
    a.do("take", "castle_lord").end(2)
    assert a.cost("castle_lord") == 8 and a.s.mana == now - 1
    a = At("Paladin", hand="sworn_brothers").do("play", "sworn_brothers")
    assert a.mine() == ["sworn_brothers"] * 2 and all(m.kw & KEYWORDS["Shield"] for m in a.s.board)
    assert len(At("Paladin", hand="sworn_brothers", side="retainer " * 5).do("play", "sworn_brothers").mine()) == BOARD_MAX


@plays("hearthstone", "What is left of a minion after Lay Down Arms?", "Is Golden Oath for one turn or for good?", "Is there Silence?")
def test_larger_and_smaller():
    assert not [c.name for c in SERVED if "ilence" in c.text]
    a = At("Paladin", hand="lay_down_arms oath", their_side="morning_star").do("play", "lay_down_arms", "morning_star")
    m = a.see("morning_star")
    assert (m.atk, m.hp) == (1, 1) and m.kw == CARDS["morning_star"].kw
    a.do("play", "oath", "morning_star")
    assert (m.atk, m.hp) == (5, 5)
    a.end(3)
    assert (m.atk, m.hp) == (5, 5)
    a.g.bounce(m.id)
    assert (a.t.hand[-1].atk, a.t.hand[-1].less) == (0, 0)
    a = At("Paladin", hand="lay_down_arms coal_thrower", their_side="ashborn_falconer").do("play", "lay_down_arms", "ashborn_falconer").do("burn", "coal_thrower", "ashborn_falconer")
    assert [x.card.key for x in a.t.hearth] == ["ashborn_falconer"]


@plays("hearthstone", "Do I get my minion back that The Whisper took?", "What does Speaker for the Ashes copy?", "What does the copy from Ash Reader cost?", "What do I get with Steal the Fire?")
def test_what_the_priest_takes():
    for key, at_once in (("castle_lord", False), ("horned_king", True), ("red_hunter", True)):
        a = At("Priest", hand="whisper", their_side=f"{key} retainer").do("play", "whisper", key)
        assert a.mine() == [key] and a.can("attack", key) == at_once
        a.end(2)
        assert a.mine() == [key] and a.can("attack", key)
    a = At("Priest", hand="ash_speaker", their_fire="red_sky_dragon falling_star", their_down="snare", their_side="morning_star", mana=20)
    assert [m.target for m in a.g.legal() if m.kind == "play"] == [a.id("red_sky_dragon")]
    a.do("play", "ash_speaker")
    assert a.mine() == ["ash_speaker", "red_sky_dragon"] and a.see("morning_star").hp == 9 and len(a.t.hearth) == 3 and not a.can("attack")
    a = At("Priest", hand="ash_reader", their_fire="red_sky_dragon", their_down="snare")
    a.g.ripen(a.foe, 4)
    a.do("play", "ash_reader")
    assert a.cost("red_sky_dragon") == 8 and len(a.t.hearth) == 2
    a = At("Priest", hand="soul_theft", their_fire="red_sky_dragon", their_down="snare", mana=9)
    a.g.ripen(a.foe, 4)
    assert a.cost("soul_theft") == 3
    b = At("Priest", hand="soul_theft", their_down="snare", mana=9).do("play", "soul_theft")
    assert [x.down for x in b.s.hearth] == [False]
    a.do("play", "soul_theft", "red_sky_dragon")
    assert a.s.mana == 7 and a.cost("red_sky_dragon") == 4 and len(a.t.hearth) == 1


@plays("hearthstone", "Why did Mercy Turned deal no damage?", "Why did Bell Ringer draw nothing?", "Whom can Call Them Back bring?", "Does a minion still do its last thing with Last Rites?")
def test_healing_and_the_dead():
    a = At("Priest", side="mercy_turned bell_ringer", their_side="pit_lord", hand="wandering_healer")
    a.s.life = 29
    a.do("power", "", "me")
    assert a.t.life == LIFE - 1 and len(a.s.hand) == 1
    a.see("pit_lord").hp = 3
    a.do("play", "wandering_healer", "pit_lord")
    assert a.t.life == LIFE - 1 - 3 and len(a.s.hand) == 1
    a = At("Priest", side="mercy_turned bell_ringer").do("power", "", "bell_ringer")
    assert a.t.life == LIFE and not a.s.hand
    a = At("Priest", hand="call_back", their_side="retainer pit_lord", their_fire="red_sky_dragon")
    assert not a.can("play")
    a.g.destroy(a.id("retainer")), a.g.settle()
    assert not a.can("play")
    a.g.destroy(a.id("pit_lord")), a.g.settle(), a.g.melt(a.foe, a.id("red_sky_dragon"))
    a.do("play", "call_back")
    assert {c.key for c in a.g.ask.cards} == {"pit_lord", "red_sky_dragon"}
    a.pick(next(c.id for c in a.g.ask.cards if c.key == "pit_lord"))
    assert a.mine() == ["pit_lord"] and a.s.life == LIFE
    a = At("Priest", hand="last_rites", their_side="pack_mother").do("play", "last_rites", "pack_mother")
    assert a.yours() == ["hound", "hound"]
    assert At("Priest", hand="last_rites", their_side="silver_lancer").do("play", "last_rites", "silver_lancer").yours() == []


@plays("hearthstone", "What counts as another card played this turn?", "How large can The Lone Shadow become?")
def test_cards_played_before():
    for before, dealt in ((("play", "first_strike", "pit_lord"), 4), (("burn", "old_river"), 2), (("power",), 2), (("attack", "roof_runner", "pit_lord"), 2)):
        a = At("Rogue", hand="red_cut first_strike old_river", fire="shade echo echo echo", side="roof_runner", their_side="pit_lord").do(*before).do("play", "red_cut", "hero")
        assert LIFE - a.t.life == dealt, before
    a = At("Rogue", hand="first_strike red_cut lone_shadow night_smuggler", their_side="pit_lord").do("play", "first_strike").do("play", "red_cut", "hero").do("play", "lone_shadow").do("play", "night_smuggler").end()
    assert (a.see("lone_shadow").atk, a.see("lone_shadow").hp) == (6, 6)


@plays("hearthstone", "Does the card stay cheaper when Night Smuggler dies?", "What does a minion cost after Smoke Bomb?", "How many Shades does Out of the Dark bring?")
def test_back_to_the_hand():
    a = At("Rogue", side="night_smuggler", fire="old_river").do("power")
    a.g.destroy(a.id("night_smuggler")), a.g.settle()
    assert a.cost("old_river") == 8 and a.do("burn", "old_river").cost("old_river") == 8
    a = At("Rogue", hand="grandmaster", side="night_smuggler", fire="old_river").do("play", "grandmaster").pick("old_river")
    assert a.cost("old_river") == 5
    a = At("Rogue", hand="smoke_bomb smoke_bomb", their_side="pit_lord retainer").do("play", "", "pit_lord").do("play", "", "retainer")
    assert [(c.key, c.less) for c in a.t.hand] == [("pit_lord", 0)]
    a = At("Rogue", hand="strike_force", fire="old_river echo")
    assert not a.can("play")
    a.s.deck = []
    a.end(2)
    a.s.mana = 9
    a.do("play", "strike_force")
    assert a.mine() == ["shade", "shade"] and a.can("attack")


@plays("hearthstone", "Five Stars before or after Clear Sky?", "What does Five Stars do with Eye of the Storm?", "Why was Tide Dragon so cheap?", "Does Tide Walker grow with Eye of the Storm?", "Eye of the Storm: on the table or in the hearth?")
def test_dimmed_stones():
    fire = "echo " * 5
    a = At("Shaman", hand="five_stars clear_sky", fire=fire, mana=6).do("play", "five_stars")
    assert a.s.mana == 6 - 2 + 5 and a.s.dim == 5
    a.do("play", "clear_sky")
    assert a.s.dim == 0
    a = At("Shaman", hand="five_stars clear_sky", fire=fire, mana=6).do("play", "clear_sky").do("play", "five_stars")
    assert a.s.dim == 5
    a = At("Shaman", hand="five_stars", side="sun_shaman tide_walker", fire=fire, mana=6).do("play", "five_stars")
    assert a.s.mana == 9 and a.s.dim == 0 and a.see("tide_walker").atk == 3
    a = At("Shaman", hand="five_stars tide_dragon", side="tide_walker", fire=fire, mana=6).do("play", "five_stars")
    assert a.see("tide_walker").atk == 8 and a.cost("tide_dragon") == 3
    a.do("play", "tide_dragon").do("attack", "tide_dragon", "hero").do("attack", "tide_dragon", "hero")
    assert a.t.life == LIFE - 8
    a = At("Shaman", hand="black_storm four_winds", side="tide_walker", fire="echo")
    a.do("play", "black_storm").do("play", "four_winds")
    assert a.see("tide_walker").atk == 6
    a = At("Shaman", hand="thunder_bolt", fire="sun_shaman echo echo").do("play", "thunder_bolt", "hero").do("power")
    assert a.s.dim == 0
    a = At("Shaman", hand="black_storm sun_shaman", fire="echo echo echo").do("play", "black_storm").do("play", "sun_shaman")
    assert a.s.dim == 0


@plays("hearthstone", "What if Frog Song hits a minion that does something when it dies?", "Can a Frog turn back?", "Can the spirits attack with Wind Singer?")
def test_frogs_and_spirits():
    for key in ("ashborn_falconer", "moon_queen"):
        a = At("Shaman", hand="frog_song coal_thrower", their_side=key).do("play", "frog_song", key).do("burn", "coal_thrower", key)
        assert not a.t.board and not a.t.hearth and not a.t.grave
    a = At("Shaman", hand="frog_song", side="pit_lord", their_side="castle_lord").do("play", "frog_song", "castle_lord")
    m = a.see("castle_lord")
    assert (m.atk, m.hp) == (0, 1) and not a.can("attack", "pit_lord", "hero")
    a.g.bounce(m.id)
    assert not a.t.hand
    assert not At("Shaman", side="stone_spirit").can("attack") and At("Shaman", side="stone_spirit wind_drummer").can("attack", "stone_spirit")


@plays("hearthstone", "Which cost counts for Feed the Fire?", "Who wins when Everything Burns kills both heroes?", "Does Everything Burns set off their Traps?", "Which burns count for Ash Fiend?")
def test_the_pyre():
    a = At("Warlock", hand="feed_the_fire falling_star", their_side="pit_lord")
    a.s.hand[-1] = a.s.hand[-1]._replace(less=3)
    a.do("play", "feed_the_fire", "pit_lord").pick("falling_star")
    assert a.see("pit_lord").hp == 2 and a.s.life == LIFE - 4 and a.t.life == LIFE - 2 and a.s.hearth
    a = At("Warlock", hand="all_burns")
    a.s.life = a.t.life = 2
    a.do("play", "all_burns")
    assert a.g.over and a.g.winner is None
    a = At("Warlock", "Hunter", hand="all_burns", side="morning_star", their_down="snare powder_keg", their_fire="jaws").do("play", "all_burns").do("attack", "morning_star", "hero")
    assert [x.card.key for x in a.t.hearth] == ["jaws"] and a.t.life == LIFE - 10
    a = At("Warlock", side="ash_fiend pyre_tender", hand="old_river echo").do("burn", "old_river")
    assert a.see("ash_fiend").atk == 3
    a.end()
    assert a.see("ash_fiend").atk == 4
    a.g.burn(a.foe, a.g.make("old_river"))
    assert a.see("ash_fiend").atk == 4


@plays("hearthstone", "Do the minions Lord Under the Fire calls do what they do when played?", "How much damage does The Last Fire do?", "Does the card Pyre Tender burns do its Ember?", "Can I use Drink the Heart on a small minion?")
def test_the_warlocks_large_ones():
    a = At("Warlock", hand="demon_gate", fire="pit_lord red_sky_dragon", their_side="beetle_keeper").do("play", "demon_gate").pick("pit_lord").pick("red_sky_dragon")
    assert a.mine() == ["demon_gate", "pit_lord", "red_sky_dragon"] and a.yours() == ["beetle_keeper"] and a.s.life == LIFE and not a.can("attack") and not a.s.hearth
    a = At("Warlock", hand="last_fire", fire="echo " * HEARTH_MAX, their_side="pit_lord")
    a.t.armor = 5
    a.do("play", "last_fire")
    assert a.t.life == LIFE - 18 + 5 and not a.s.hearth
    for key, hurt, hand in (("coal_thrower", 0, 0), ("lantern_goblin", 0, 1), ("falling_star", 2, 0)):
        a = At("Warlock", side="pyre_tender").deck(key).end()
        assert a.s.hearth[-1].card.key == key and a.t.life == LIFE - hurt and len(a.s.hand) == hand
    a = At("Druid").deck("thunder_bolt").do("power")
    assert a.t.life == LIFE and a.s.dim == 0
    for key, healed in (("retainer", 3), ("silver_lancer", 0)):
        a = At("Warlock", hand="heart_drinker", their_side=key)
        a.s.life = 20
        assert a.do("play", "heart_drinker", key).s.life == 20 + healed


@plays("hearthstone", "How can the Warrior deal so much damage at once?", "Which cost counts when I melt a stone?", "What does Master of the Forge do with a melted stone?", "How many cards can I burn with Forge Maiden?")
def test_melting():
    a = At("Warrior", hand="iron_wall shield_rush", their_side="retainer " * 6).do("play", "iron_wall").do("play", "shield_rush", "hero")
    assert a.t.life == LIFE - 18 and a.s.armor == 0 and a.s.mana == 7
    a = At("Warrior", hand="smelt pour anvil_brute old_river falling_star", side="forge_maiden", fire="red_sky_dragon ember_blade iron_wall echo echo echo echo echo", mana=9)
    a.g.ripen(a.me, 9)
    a.do("play", "smelt", "red_sky_dragon")
    assert a.s.armor == 8
    a.do("play", "pour", "hero").pick("ember_blade")
    assert a.t.life == LIFE - 3
    a.do("play", "anvil_brute", "iron_wall")
    assert a.see("anvil_brute").atk == 4 and a.g.burns_left(a.me) == 4
    a.end(2)
    assert a.g.burns_left(a.me) == 1
    a = At("Warrior", hand="smelt", side="forge_master", fire="old_river echo")
    a.g.ripen(a.me)
    a.do("play", "smelt", "old_river")
    assert a.s.armor == 10 and a.cost("old_river") == 8
    a = At("Mage", hand="stone_breaker", their_side="forge_master", their_fire="old_river").do("play", "stone_breaker")
    assert [c.key for c in a.t.hand] == ["old_river"]


@plays("hearthstone", "How do I get a minion hurt for Finishing Cut?", "How do I make The Wounded General strong?", "Whom does Red Mask count?", "Whom should I choose with Last One Standing?", "Which stones does Ember Blade count?")
def test_the_warriors_blows():
    a = At("Warrior", hand="finishing_cut hammer_ring wounded_general", side="red_mask", their_side="pit_lord silver_lancer", mana=20)
    assert not a.can("play", "finishing_cut")
    a.do("play", "wounded_general").do("play", "hammer_ring")
    assert a.g.attack_of(a.me, a.see("wounded_general")) == 10 and a.see("red_mask").atk == 5
    assert a.can("play", "finishing_cut", "pit_lord") and not a.can("play", "finishing_cut", "silver_lancer") and a.can("attack", "wounded_general")
    a.g.heal(a.id("wounded_general"), 9)
    assert a.g.attack_of(a.me, a.see("wounded_general")) == 4
    a = At("Warrior", hand="last_one_standing", side="red_mask pit_lord", their_side="silver_lancer pack_mother").do("play", "last_one_standing", "pit_lord")
    assert a.mine() == ["pit_lord"] and a.yours() == ["hound", "hound"]
    a = At("Warrior", hand="smelt ember_blade smelt", fire="echo echo echo echo echo echo").do("play", "smelt").do("play", "ember_blade")
    assert a.s.blade[0] == 3
    a.do("play")
    assert a.s.blade[0] == 3


@plays("hearthstone", "Which cards does Forest Kirin make cheaper?", "Forest Kirin: on the table or in the hearth?", "What does Awaken not do?", "Does Petal Beast shrink when I take a stone back?", "Do the cards stay 2 cheaper after Spring Rain?")
def test_the_old_forest():
    a = At("Druid", hand="old_river forest_kirin red_sky_dragon shape_walker", fire="forest_kirin")
    assert (a.cost("old_river"), a.cost("red_sky_dragon"), a.cost("shape_walker")) == (8, 6, 5)
    a.do("play", "forest_kirin")
    assert a.cost("old_river") == 4
    a.g.destroy(a.s.board[0].id), a.g.settle()
    assert a.cost("old_river") == 8
    for key in ("green_star", "red_sky_dragon", "shape_walker"):
        a = At("Druid", hand="awaken", fire=f"{key} echo", their_side="beetle_keeper").do("play", "awaken", key)
        assert a.t.life == LIFE and a.yours() == ["beetle_keeper"] and a.can("attack", a.s.board[0].id, "beetle_keeper") and not a.can("attack", a.s.board[0].id, "hero") and len(a.s.hearth) == 1
        assert (a.s.board[0].atk, a.s.board[0].hp) == (CARDS[key].atk, CARDS[key].hp)
    a = At("Druid", hand="petal_beast old_river", fire="echo echo cloud_reader").do("play", "petal_beast").do("burn", "old_river").end(2).do("take", "cloud_reader")
    assert (a.see("petal_beast").atk, a.see("petal_beast").hp) == (3, 3)
    a = At("Druid", hand="spring_rain", fire="old_river cloud_reader").do("play", "spring_rain").do("take", "old_river")
    assert a.cost("old_river") == 8


@plays("hearthstone", "What happens when Ashborn Falconer dies?", "What can Stone Breaker melt?", "What does Mirror Maiden copy?", "Does Cellar Scorpion's Poison kill through a Shield?", "Whose burns does Smoke Drinker count?", "Is Silver Lancer hurt when she attacks at once?",
       "Does Red Sky Dragon hurt my own minions?", "When should I burn Spirit Steed?", "Do I have to burn a card with Ash Gleaner?")
def test_everybodys_cards():
    for stones, place in (("", "hearth"), ("echo " * HEARTH_MAX, "grave")):
        a = At(their_side="ashborn_falconer", their_fire=stones)
        a.g.destroy(a.id("ashborn_falconer")), a.g.settle()
        last = a.t.hearth[-1].card if place == "hearth" else a.t.grave[-1]
        assert last.key == "ashborn_falconer" and last.less == 0
    a = At("Mage", "Hunter", hand="stone_breaker", their_fire="echo", their_down="snare")
    before = a.g.mana_next(a.foe)
    a.do("play", "stone_breaker", "snare")
    assert a.g.mana_next(a.foe) == before - 1 and a.t.grave[-1].key == "snare"
    a = At(hand="mirror_maiden mirror_maiden", their_side="pit_lord", side="ashborn_falconer", mana=20)
    a.g.buff(a.see("pit_lord"), 4, 4), a.g.hit(a.id("pit_lord"), 3)
    a.do("play", "mirror_maiden", "pit_lord")
    m = a.see("mirror_maiden")
    assert (m.atk, m.hp, m.top) == (10, 7, 10) and m.kw & KEYWORDS["Taunt"] and a.s.life == LIFE
    for key, left in (("silver_lancer", 1), ("morning_star", 0)):
        a = At("Priest", side="cellar_scorpion", their_side=key).do("attack", "cellar_scorpion", key)
        assert (a.see(key).hp if a.see(key) else 0) == left
    a = At("Priest", side="morning_star", their_side="cellar_scorpion").do("attack", "morning_star", "cellar_scorpion")
    assert a.mine() == []
    a = At(side="smoke_drinker", hand="old_river").do("burn", "old_river")
    a.g.burn(a.foe, a.g.make("snare"), down=True)
    assert (a.see("smoke_drinker").atk, a.see("smoke_drinker").hp) == (3, 3)
    a = At(hand="silver_lancer", their_side="stone_breaker").do("play", "silver_lancer").do("attack", "silver_lancer", "stone_breaker")
    assert a.yours() == [] and a.see("silver_lancer").hp == 1
    a = At(hand="red_sky_dragon", side="cloud_reader pit_lord", their_side="beetle_keeper").do("play", "red_sky_dragon")
    assert a.mine() == ["pit_lord", "red_sky_dragon"] and a.yours() == [] and a.t.life == LIFE
    a = At("Hunter", hand="spirit_steed hound", side="blade_rat pack_leader").do("burn", "spirit_steed").do("play", "hound")
    assert [a.g.attack_of(a.me, m) for m in a.s.board] == [6, 3, 2]
    a.end()
    assert a.see("blade_rat").temp == 0
    a = At("Priest", hand="ash_gleaner old_river", fire="wandering_healer").do("play", "ash_gleaner", 0)
    assert a.g.ask is None and a.can("burn")
    a = At("Priest", hand="ash_gleaner old_river", fire="wandering_healer")
    a.s.life = 20
    a.do("play", "ash_gleaner", "wandering_healer").pick("wandering_healer")
    assert a.s.life == 23 and a.can("burn", "old_river")


@plays("hearthstone", "How much does an Ember do with Star Charts?", "What if Anvil Brute melts no stone?", "What makes Tide Walker grow?", "Is Awaken good on The Horned King?", "Which minions step out with Lord Under the Fire?")
def test_cards_that_ask_for_the_right_partner():
    for name, seen in (("Falling Star", lambda t: LIFE - t.t.life == 4), ("Lantern Goblin", lambda t: len(t.s.hand) == 2), ("Temple Guardian", lambda t: t.s.armor == 6)):
        t = At(hand=f"{KEY['Star Charts']} {KEY[name]}").do("play", KEY["Star Charts"]).pick(KEY[name])
        assert seen(t), name
    t = At("Warrior", "Mage", hand=KEY["Anvil Brute"]).do("play", KEY["Anvil Brute"])
    brute = t.see(KEY["Anvil Brute"])
    assert (brute.atk, brute.hp) == (2, 6) and not t.can("attack", KEY["Anvil Brute"])
    dims = {"Thunderbolt": 1, "Fox Spirits": 1, "Four Winds": 1, "Black Storm": 2, "Stone Elder": 2, "Five Stars": 6}
    for name, n in dims.items():
        t = At("Shaman", "Mage", hand=KEY[name], side=KEY["Tide Walker"], fire="treant " * 6, their_side="treant")
        before = t.see(KEY["Tide Walker"]).atk
        t.do("play", KEY[name], "hero" if name == "Thunderbolt" else "")
        assert t.see(KEY["Tide Walker"]).atk == before + n, name
    assert dims.keys() == {d.name for d in SERVED if d.cls == "Shaman" and "Dim" in d.text and not re.search(r"Whenever|cannot|Dimmed for", d.text)}
    for kind, what in (("burn", KEY["Thunderbolt"]), ("power", "")):
        t = At("Shaman", "Mage", hand=KEY["Thunderbolt"], side=KEY["Tide Walker"], fire="treant " * 6)
        before = t.see(KEY["Tide Walker"]).atk
        t.do(kind, what)
        assert t.see(KEY["Tide Walker"]).atk == before + 1, kind
    t = At("Druid", "Mage", hand=KEY["Awaken"], fire=KEY["The Horned King"]).do("play", KEY["Awaken"])
    assert t.can("attack", t.s.board[0].id, "hero") and (CARDS[KEY["Awaken"]].cost, CARDS[KEY["The Horned King"]].cost) == (5, 8)
    t = At("Druid", "Mage", hand=KEY["Awaken"], fire=KEY["Red Sky Dragon"], their_side="treant").do("play", KEY["Awaken"])
    assert t.can("attack", t.s.board[0].id, "treant") and not t.can("attack", t.s.board[0].id, "hero")
    large = [KEY[n] for n in ("Red Sky Dragon", "Pit Lord", "Ash Fiend", "Burning Mare")]
    t = At("Warlock", "Mage", hand=KEY["Lord Under the Fire"], fire=" ".join(large)).do("play", KEY["Lord Under the Fire"])
    assert {c.key for c in t.g.ask.cards} == {*large} and t.g.ask.note == 3 and t.g.ask.skip


@plays("hearthstone", "How many cards does Bell Ringer draw with Candle Priestess?", "Can Call Them Back bring one of their minions?", "Does Pyre Tender empty my deck too fast?")
def test_cards_drawn_and_cards_lost():
    t = At("Priest", "Mage", side=f"{KEY['Bell Ringer']} {KEY['Candle Priestess']} treant hound")
    t.see("treant").hp -= 1
    t.end()
    assert len(t.s.hand) == 1
    t = At("Priest", "Mage", hand=f"{KEY['Last Rites']} {KEY['Call Them Back']}", their_side=KEY["Pit Lord"]).do("play", KEY["Last Rites"], KEY["Pit Lord"])
    t.do("play", KEY["Call Them Back"])
    if t.g.ask:
        t.g.do(t.g.legal()[0])
    assert t.mine() == [KEY["Pit Lord"]]
    lost = {}
    for side in ("", KEY["Pyre Tender"]):
        t = At("Warlock", "Mage", side=side)
        n = len(t.s.deck)
        t.end(2)
        lost[side] = n - len(t.s.deck)
    assert lost == {"": DRAWS, KEY["Pyre Tender"]: DRAWS + 1} and (30 - OPENING[0]) / DRAWS == 13


@plays("hearthstone", "Can the Priest bring back a minion that I killed?", "How many minions are too many against the Priest?")
def test_what_the_priest_brings_back_and_clears():
    star, back, heart = KEY["Morning Star"], KEY["Call Them Back"], KEY["Open Heart"]
    for side, their_side in ((star, "treant"), ("treant", star)):  # it died on either side
        t = At("Priest", "Paladin", hand=back, side=side, their_side=their_side)
        t.see(star).hp = 0
        t.g.settle()
        assert star not in t.mine() + t.yours()
        t.do("play", back)
        if t.g.ask:
            t.g.do(t.g.legal()[0])
        risen = next(m for m in t.s.board if m.key == star)
        assert risen.hp == CARDS[star].hp and CARDS[back].cost == 5
    for n, cost in ((1, 5), (3, 3), (4, 2)):
        t = At("Priest", "Paladin", hand=heart, their_side=" ".join(["retainer"] * n))
        t.do("play", heart)
        assert t.s.mana == 10 - cost and not t.t.board


@plays("hearthstone", "Can a minion attack in the turn it comes out of the hearth?", "What if I have no stone left in the hearth?", "Can I burn a minion that is on the table?", "Does a burned card come back by itself?",
       "Can I use my hero power twice in a turn?")
def test_what_the_hearth_does_not_do():
    for name, ready in (("The Horned King", True), ("Chain Fang", False), ("Mother of the Pack", False)):
        t = At("Hunter", "Mage", fire=KEY[name] + " treant" * 8, mana=9).do("take", KEY[name]).do("play", KEY[name])
        assert t.can("attack", t.s.board[0].id, "hero") == ready, name
    t = At(side="treant").end(2)
    assert not t.s.hearth and t.s.mana == 1
    t = At(side="treant", hand="hound" if "hound" in CARDS else "treant", mana=1)
    assert {m.src for m in t.g.legal() if m.kind == "burn"} == {t.s.hand[0].id}
    t.do("burn", t.s.hand[0].id)
    assert t.s.mana == 2 and not t.s.hand
    t.end(2)
    assert len(t.s.hearth) == 1 and all(c.key == "treant" for c in t.s.hand), "it lies there, and two others are drawn"
    t.s.deck = []
    t.end(2)
    assert not t.s.hearth and len(t.s.hand) == DRAWS + 1, "with an empty deck the stone comes, and hurts nobody"
    assert {d.name for d in SERVED if "it becomes a stone" in d.text} == {"Ashborn Falconer", "The Moon Queen"}
    t = At().do("power", "", "hero")
    assert not t.can("power")


@plays("hearthstone", "How do I get rid of a Shield?", "Can a hero be frozen?", "Why did my minion go back to my hand?")
def test_shields_ice_and_minions_sent_back():
    t = At(hand=KEY["Falling Star"], their_side=KEY["Silver Lancer"]).do("play", KEY["Falling Star"], KEY["Silver Lancer"])
    assert t.yours() and not t.see(KEY["Silver Lancer"]).kw & KEYWORDS["Shield"]
    for name, cls in (("Smoke Bomb", "Rogue"), ("Last Rites", "Priest"), ("The Whisper", "Priest")):
        t = At(cls, "Mage", hand=KEY[name], their_side=KEY["Silver Lancer"]).do("play", KEY[name], KEY["Silver Lancer"])
        assert not t.yours(), name
    t = At("Paladin", "Mage", hand=KEY["Lay Down Arms"], their_side=KEY["Silver Lancer"]).do("play", KEY["Lay Down Arms"], KEY["Silver Lancer"])
    assert (t.see(KEY["Silver Lancer"]).atk, t.see(KEY["Silver Lancer"]).hp) == (1, 1)
    for frozen in (False, True):
        t = At("Mage", "Druid", side=KEY["Moonlit Warden"], their_fire="treant treant treant")
        if frozen:
            t.do("attack", KEY["Moonlit Warden"], "hero")
        t.end().do("power")
        assert t.can("attack", "hero") != frozen
    assert {d.name for d in SERVED if "owner's hand" in d.text} == {"Snare", "Smoke Bomb"}
    t = At("Rogue", "Mage", side=KEY["Roof Runner"])
    runner = t.see(KEY["Roof Runner"])
    assert runner.kw & KEYWORDS["Stealth"]
    t.do("attack", KEY["Roof Runner"], "hero")
    assert not t.see(KEY["Roof Runner"]).kw & KEYWORDS["Stealth"]


@plays("hearthstone", "How do I get rid of their Armor?", "Does Lifesteal count for my spells?")
def test_armor_and_lifesteal():
    a = At("Mage", hand="falling_star", fire="echo echo echo")
    a.t.armor = 4
    a.end(2)
    assert a.t.armor == 4 and a.do("play", "falling_star", "hero").t.life == LIFE - 2 and a.t.armor == 0
    a = At("Priest", side="morning_star", hand="burning_prayer red_cut", their_side="retainer")
    a.s.life = 10
    a.do("play", "red_cut", "hero")
    assert a.s.life == 10
    assert At("Priest", side="morning_star").see("morning_star").kw & KEYWORDS["Lifesteal"]


def test_what_hits_them_all_does():
    for name in HIT_ALL:
        d = CARDS[KEY[name]]
        a = At("Mage", hand=d.key, their_side="retainer " * 5).do("play", d.key)
        assert not a.t.board, name


@plays("hearthstone", "Can I do something in their turn?", "Can I end my turn without doing anything?", "Can I play cards after I attack?", "Do I have to attack?", "Does the minion I attack hit back?", "Does what is left of a hit go on to the hero?")
def test_who_is_hit():
    assert asked_out_of_turn("hearthstone") == set()
    a = At(side="flame_spirit", their_side="retainer treant")
    a.see("flame_spirit").atk = 8
    assert any(m.kind == "end" for m in a.g.legal())
    a.do("attack", "flame_spirit", "retainer")
    assert "retainer" not in a.yours() and a.see("flame_spirit") is None and a.t.life == LIFE, "both fell, and nothing went on"
    a = At(side="retainer", hand="falling_star echo")
    a.do("attack", "retainer", "hero")
    assert a.can("play", "falling_star") and a.can("burn", "echo") and a.can("end")
    assert a.see("retainer").hp == 1 and a.t.life == LIFE - 1
    a = At(side="retainer")
    a.end()
    assert any(m.target == a.s.hero_id for m in a.g.legal() if m.kind == "attack") or not a.t.board, "one without Taunt stands in nobody's way"


@plays("hearthstone", "Is it bad to go second?", "Can I see what they burned?", "Can I burn my last card?", "Can I take a Trap back?", "Where do used cards go?")
def test_what_lies_in_the_hearth():
    assert OPENING == (4, 6) and LATE_FIRE == 1
    trap = next(c for c in SERVED if c.is_trap)
    a = At(hand="falling_star", their_fire="echo", their_down=trap.key)
    a.do("burn", "falling_star")
    assert not a.s.hand and len(a.end(2).s.hand) == DRAWS == 2
    shown = {s.card.key: s.down for s in a.t.hearth}
    assert shown == {"echo": False, trap.key: True}
    a = At(down=trap.key)
    a.do("take", trap.key)
    assert [c.key for c in a.s.hand] == [trap.key] and not a.s.hearth
    a.end(2).do("burn", a.s.hand[0].id)
    assert a.s.hearth
    a = At("Priest", hand="falling_star", side="morning_star", their_side="flame_spirit")
    a.see("morning_star").hp = 1
    a.do("play", "falling_star", "hero").do("attack", "morning_star", "flame_spirit")
    assert sorted(c.key for c in a.s.grave) == ["falling_star", "morning_star"]


@plays("hearthstone", "Can my hero and my minions attack in the same turn?", "How long does Ember Blade last?", "What can I burn?", "Does the order of my attacks matter?")
def test_everything_attacks_once_and_the_blade_twice():
    assert [d.name for d in SERVED if d.kind == "weapon"] == ["Ember Blade"] and CARDS[KEY["Ember Blade"]].hp == 2
    a = At("Warrior", hand="ember_blade falling_star snare treant", side="retainer", their_side="temple_guardian")
    assert all(a.can("burn", k) for k in ("ember_blade", "falling_star", "snare", "treant"))
    a.do("play", "ember_blade")
    assert not a.can("attack", "me", "hero") and a.can("attack", "me", "temple_guardian")
    a.t.board.clear()
    a.do("attack", "me", "hero").do("attack", "retainer", "hero")
    assert a.t.life == LIFE - 2 - 1 and a.s.blade[1] == 1 and not a.can("attack")
    a.end(2).do("attack", "me", "hero")
    assert a.s.blade[1] == 0 and not a.can("attack", "me")


@plays("hearthstone", "How much life does a hero have?", "How much mana do I have next turn?", "Do both players burn cards?", "How many cards can I play in one turn?")
def test_life_and_mana_and_both_hearths():
    for hero in HEROES:
        a = At(hero, hand="echo echo", fire="echo echo", their_fire="echo echo echo")
        assert a.s.life == LIFE == 30
        a.end(2)
        assert a.s.mana == 1 + 2 and a.do("burn", a.s.hand[0].id).s.mana == 1 + 3
    a = At("Mage", hand="falling_star falling_star retainer retainer", mana=9)
    for card in [c.id for c in a.s.hand if c.key == "retainer"]:
        a.do("play", card)
    a.end()
    assert a.can("burn")


@plays("hearthstone", "How do I stop a minion that attacks at once?", "What is the difference between Rush and Charge?")
def test_rush_charge_and_taunt():
    for name, hero in (("Blade Rat", True), ("Cellar Scorpion", False)):
        a = At(hand=KEY[name], their_side="retainer").do("play", KEY[name])
        mine = a.s.board[0].id
        assert a.can("attack", mine, "retainer") and a.can("attack", mine, "hero") == hero
        a = At(hand=KEY[name], their_side="temple_guardian retainer").do("play", KEY[name])
        assert {m.target for m in a.g.legal() if m.kind == "attack"} == {a.id("temple_guardian")}
    a = At("Hunter", down="snare")
    a.end()
    a.t.hand = [a.g.make(KEY["Blade Rat"])]
    a.t.mana = 10
    a.do("play", a.t.hand[0].id).do("attack", a.t.board[0].id)
    assert not a.t.board and a.t.hand[0].key == KEY["Blade Rat"] and a.s.life == LIFE


@plays("hearthstone", "Can the enemy do something to my hearth?", "Which Traps are there?")
def test_who_reaches_a_hearth_that_is_not_his():
    assert {d.name for d in SERVED if re.search(r"enemy's (hearth|face-down stones)", d.text)} == {"Stone Breaker", "Steal the Fire", "Ash Reader", "Speaker for the Ashes", "Everything Burns"}
    assert {d.name for d in SERVED if d.is_trap} == {"Snare", "Powder Keg", "Ambush", "Jaws"}
    decks = {hero: {CARDS[k if isinstance(k, str) else k[0]].name for k in cards} for hero, cards in LISTS.items()}
    holds = lambda name: {hero for hero, names in decks.items() if name in names}
    assert all(holds(t) == {"Hunter"} for t in ("Snare", "Powder Keg", "Ambush", "Jaws")) and holds("Everything Burns") == {"Warlock"}
    assert all(holds(c) == {"Priest"} for c in ("Steal the Fire", "Ash Reader", "Speaker for the Ashes"))


@plays("hearthstone", "Which cards make a minion larger for good?", "Can I hit my own minion with a spell?")
def test_what_stays_on_a_minion_and_what_hits_my_own():
    for name, side, grown in (("Golden Oath", "retainer", (5, 5)), ("Paper Ward", "retainer", (1, 3)), ("Drill Captain", "retainer", (2, 2)), ("Beast Friend", KEY["Blade Rat"], None)):
        a = At(hand=KEY[name], side=side)
        was = a.see(side).atk, a.see(side).hp
        a.do("play", KEY[name], *([] if name == "Drill Captain" else [side])).end(2)
        assert (a.see(side).atk, a.see(side).hp) == (grown or (was[0] + 2, was[1] + 2)), name
    a = At("Warrior", hand="falling_star " + KEY["Ring of the Hammer"], side=KEY["The Wounded General"], their_side="retainer")
    assert a.can("play", "falling_star", KEY["The Wounded General"])
    before = a.g.attack_of(a.me, a.see(KEY["The Wounded General"]))
    a.do("play", KEY["Ring of the Hammer"])
    assert a.g.attack_of(a.me, a.see(KEY["The Wounded General"])) == before + 6
