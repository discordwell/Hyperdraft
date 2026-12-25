"""A Minecraft card does what it prints: each card of the five decks played once, step by step, in a match set up by hand (`minecraft_scene.py`).

"@" is the card itself. A step is a move ("strike @ > their Zombie", "hit 0 > base": your own, in lane 0) or, after "=", what is so since the moves
before it: who is gone or here, who lost or gained how much, what can be done now. "#1" is the first number that the card prints, and the name of a
mob in an amount is its attack, "ground 0" what mining that lane gives.
"""
from __future__ import annotations

import re

import pytest

from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C
from tests.table.minecraft_scene import FOE, ME, MORNING, NIGHT, Scene, names

PLAYS: list = []


def _(name: str, steps: str, **scene) -> None:
    PLAYS.append(pytest.param(name, steps, scene, id=f"{name} {sum(p.values[0] == name for p in PLAYS) + 1}"))


DUSK, DAWN = dict(turn=NIGHT), dict(turn=MORNING - 2)  # the first night turn of yours, and the last

# ---- the village
_("Alex's Scout", "play @ > lane2; = lit 2; = can work @", hand="@", **DUSK)
_("Allay Courier", "play @ > lane0; = hand: Diamond Armor", hand="@", deck="Chest, Diamond Armor, Iron Pickaxe")
_("Wolf Pack", "play @ > lane0; = @ strikes #1 + #1 more; = can strike @ > base", hand="@", mine="Steve's Helper lane0, Steve's Helper lane0, Zombie lane1")
_("Villager Mason", "play @ > lane0; pick sq8; = Wall at sq8", hand="@")
_("Panda Forager", "mine 0; = you gain #1; end; end; work Steve's Helper; = you gain #1", mine="@ lane1, Steve's Helper lane0", hp=10)
_("Snow Golem", "strike @ > their Zombie; end; = cannot strike their Zombie > @; end; end; = can strike their Zombie > @", mine="@ lane0", theirs="Zombie lane0")
_("Iron Golem", "= cannot strike Zombie > base; = can strike Zombie > their @", mine="Zombie lane2", theirs="@ lane0")
_("Shulker Sentry", "strike Zombie > their @; = hand: Zombie; = their @ loses Zombie", mine="Zombie lane0", theirs="@ lane0")
_("Shulker Sentry", "strike @ > their Zombie; = their hand: Zombie", mine="@ lane0", theirs="Zombie lane0")
_("Elder Guardian", "mine 0; = their Zombie loses #1; = their Zombie 2 loses #1; = their Zombie 3 loses 0", mine="@ lane2", theirs="Zombie lane0, Zombie foe3, Zombie lane1")
_("Chest", "end; end; = you hold 2", mine="@ sq0")
_("Farm Plot", "end; end; = you gain #1; = Iron Golem gains #1; = Wall gains 0", mine="@ sq0, Iron Golem lane0-4, Wall sq1-3", hp=10)
_("Beacon", "play @ > sq4; = Steve's Helper strikes #1 more; = Zombie strikes 0 more; = can play Wolf Pack > lane2", hand="@, Wolf Pack", mine="Steve's Helper lane0, Zombie lane0", **DUSK)
_("Furnace", "mine 0; = you get ground 0; = you get #1 iron; end; end; work Steve's Helper; = you get #1 iron", mine="@ sq0, Steve's Helper lane0")
_("Village Watchtower", "play @ > sq2; end; = their Zombie loses #1; = their Zombie 2 loses #1; = their Zombie 3 loses 0; = they lose 0", hand="@", theirs="Zombie lane2, Zombie foe8, Zombie lane1")
_("Enchanting Table", "play @ > sq0; hit 0 > base; = they lose 1 + #1", hand="@")
_("Enchanting Table", "craft sword; hit 0 > base; = they lose Iron Sword + #1", mine="@ sq0")
_("Village Reinforcements", "= cannot play @ > lane2; play @ > lane0; = Village Guard at lane0; = Village Guard 2 at lane0", hand="@")

# ---- the mine
_("Explore Map", "play @ > lane0; = you hold 1; mine 0; = you get 3 wood", hand="@")
_("Find Diamonds", "play @ > lane2; = you get #1 diamond; mine 2; = you get 1 diamond", hand="@")
_("Strip Mine", "mine 0; play @; = you get ground 0 + ground 1 + ground 2; = cannot strike Zombie > base", hand="@", mine="Zombie lane0")
_("Iron Pickaxe", "play @; hit 0 > their Zombie; = you get ground 0; end; end; mine 0; = you get 3 wood", hand="@", theirs="Zombie lane0")
_("Diamond Sword", "play @; hit 0 > their Iron Golem; = their Iron Golem loses #1; = their Zombie loses #2", hand="@", theirs="Iron Golem lane0, Zombie lane0/tired")
_("Diamond Armor", "play @; end; strike their Warden > base; = you lose Warden - #1", hand="@", theirs="Warden lane0")
_("Iron Door", "strike Warden > base; = gone their @; = they lose 0", mine="Warden lane0", theirs="@ sq0-7")
_("Iron Door", "strike Creeper > base; = here their @; strike Spider > base; = gone their @; = they lose 0", mine="Creeper lane0, Spider lane0", theirs="@ sq0")
_("Ender Dragon", "play @ > lane0; = gone their Wall, their Torch, their Iron Door; = here their Chest, their Bed", hand="@", theirs="Wall sq0, Torch sq1, Iron Door sq2, Chest sq3")
_("Warden", "play @ > lane2; = their Iron Golem loses #1; = Iron Golem loses #1; = @ loses 0; = their Zombie loses 0", hand="@", mine="Iron Golem lane1", theirs="Iron Golem lane0, Zombie foe1")
_("TNT Blast", "play @ > their Iron Golem; = their Iron Golem loses #1; play @ 2 > their Iron Door; = gone their Iron Door; play @ 3 > their Bed; = their Bed loses #1",
  hand="@, @, @", theirs="Iron Golem lane0, Iron Door sq0")

# ---- the raid
_("Zombie", "strike @ > their Zombie Child; = Zombie Child at lane0", mine="@ lane0", theirs="Zombie Child lane0")
_("Zombie", "strike @ > their Zombie Child; = gone @, their Zombie Child, Zombie Child", mine="@ lane0-2", theirs="Zombie Child lane0")
_("Zombie", "strike @ > their Iron Golem; = gone @, Zombie Child", mine="@ lane0", theirs="Iron Golem lane0")
_("Skeleton Archer", "= can strike @ > their Zombie; strike @ > their Iron Golem; = @ loses 0", mine="@ lane0", theirs="Iron Golem lane0, Zombie lane0/tired")
_("Creeper", "strike @ > their Iron Golem; = gone @; = their Iron Golem loses @; = their Snow Golem loses #1; = Zombie loses 0", mine="@ lane0, Zombie lane0", theirs="Iron Golem lane0, Snow Golem lane0")
_("Spider", "step @ > 1; = can strike @ > base", mine="@ lane0")
_("Phantom", "= @ strikes #1 more", mine="@ lane0", beds=(ME,))
_("Phantom", "= @ strikes 0 more; end; end; = @ at lane2; = @ 2 at lane2", mine="@ lane0, @ foe4", **DAWN)
_("Pillager Patrol", "end; = you get #1 stone; = they get -#1 stone", mine="@ foe0, Zombie lane0", their_mats="1w5s2i")
_("Pillager Patrol", "end; = you get #1 + #1 stone", mine="@ lane0, Zombie foe0, Zombie foe1", their_mats="1w5s2i")
_("Ravager", "hit 0 > their Lost Soul; = @ strikes #1 more", mine="@ lane1", theirs="Lost Soul lane0")
_("Ravager", "hit 0 > base; = gone their Torch; = @ strikes #1 more", mine="@ lane1", theirs="Torch sq0")
_("Blaze", "end; = their Wall loses #1; = they lose 0", mine="@ lane0", theirs="Zombie lane0, Wall sq0")
_("Blaze", "end; = they lose #1", mine="@ lane0", theirs="Wall sq1")
_("Enderman", "play @ > lane2; pick their Wall; = Wall at sq0; = gone their Wall", hand="@", theirs="Wall sq0")
_("Enderman", "play @ > lane2; pick their Wall; = gone Wall, their Wall; = here Chest", hand="@", mine="Chest sq0", theirs="Wall sq0")
_("Wither", "play @ > lane2; = they lose #1 + #1", hand="@", mine="Zombie lane0, Zombie foe0, Steve's Helper lane0", theirs="Zombie lane0")
_("Blood Moon", "play @; = night; play Zombie > foe4; = can strike Zombie > you; end; end; = night; end; end; = day", hand="@, Zombie")
_("Creeper Ambush", "play @ > foe4; = Hidden Creeper at foe4", hand="@", theirs="Torch sq5")
_("Monster Spawner", "end; = Zombie Child at foe8", mine="@ sq2", theirs="Wall sq2, Chest sq5", **DUSK)
_("Monster Spawner", "end; = Zombie Child at lane2", mine="@ sq2, @ sq0")

# ---- the compleated
_("Compleated Villager", "strike Zombie > their @; = you get #1 oil", mine="Zombie lane0", theirs="@ lane0")
_("Compleated Steve", "= @ strikes #1 + #1 more", mine="@ lane0", their_oil=5)
_("Carnophage", "end; end; = you lose #1", mine="@ lane0")
_("Phyrexian Walker", "strike Warden > their @; = gone their @; = their Chest loses 0; = they lose 0", mine="Warden lane0", theirs="@ lane0, Chest sq0")
_("Sangromancer", "strike Steve's Helper > their Lost Soul; = you gain #1; end; strike their Iron Golem > Steve's Helper; = you gain #1", mine="@ lane1, Steve's Helper lane0, Wall sq0", theirs="Lost Soul lane0, Iron Golem lane0/tired", hp=10)
_("Phyrexian Crusader", "= can strike @ > base; = cannot strike @ > their Zombie", mine="@ lane0", theirs="Iron Golem lane0")
_("Phyrexian Crusader", "= cannot play Putrefy > their @; = can play Putrefy > their Zombie", hand="Putrefy", theirs="@ lane0, Zombie lane1")
_("Glissa, the Traitor", "strike @ > their Iron Golem; = gone their Iron Golem", mine="@ lane0", theirs="Iron Golem lane0")
_("Glissa, the Traitor", "strike their Warden > @; = gone their Warden", mine="@ lane0", theirs="Warden lane0", turn=1)
_("Glissa, the Traitor", "strike their Skeleton Archer > @; = here their Skeleton Archer", mine="@ lane0", theirs="Skeleton Archer lane0", turn=1)
_("Sheoldred, the Whispering One", "end; = they lose #2; end; = you gain #1", mine="@ lane0", hp=10)
_("Atraxa, Grand Unifier", "play @ > lane2; = you hold 2", hand="@", mats="3w1s1i1r1d")
_("Vorinclex, Voice of Hunger", "mine 0; = you get ground 0 + ground 0", mine="@ lane2")
_("Phyrexian Arena", "end; end; = you lose #1; = you get #2 stone; = you get #2 iron; = you get 0 wood", mine="@ sq0", mats="3w")
_("Mycosynth Garden", "hit 0 > their Lost Soul; = they get #1 oil; strike Zombie > their Iron Golem; = they get #1 oil", mine="@ sq0, Zombie lane1", theirs="Lost Soul lane0, Iron Golem lane1")
_("Putrefy", "= cannot play @ > their Wall; play @ > their Beacon; = gone their Beacon; play @ 2 > their Iron Golem; = gone their Iron Golem; play @ 3 > their Bed; = their Bed loses #1",
  hand="@, @, @", theirs="Wall sq0, Beacon sq3, Iron Golem lane0")
_("Glistening Oil", "= cannot play @ > their Zombie; = cannot play @ > their Zombie Child; play @ > their Iron Golem; = cannot strike their Iron Golem > base; end; end; = can strike their Iron Golem > base",
  hand="@", theirs="Iron Golem lane0-5, Zombie lane1, Zombie Child foe4")
_("Disfigure", "play @ > their Iron Golem; = their Iron Golem loses #1; = their Iron Golem strikes #2 less", hand="@", theirs="Iron Golem lane0")

# ---- the horrors
_("Lost Soul", "play @ > lane0; = @ at lane0; play @ 2 > lane2; = dark 2; = lit 0", hand="@, @", torches=(0, 2))
_("Lost Soul", "strike @ > their Zombie; = gone @; = you hold 1", mine="@ lane0", theirs="Zombie lane0")
_("Skinwalker", "play @ > lane2; pick their Warden; = @ strikes Warden - @ more; = their Zombie loses 0; = cannot strike @ > base", hand="@", theirs="Warden lane0, Zombie lane1")
_("Hollowed Villager", "play @ > lane2; end; end; work @; end; end; step @ > 1; = @ at lane1; end; end; = can work @", hand="@")
_("Ratman", "play @ > lane2; = you get #1 stone; = they get -#1 stone", hand="@", their_mats="1w5s2i")
_("Shadow Crawler", "step @ > 0; = can strike @ > base", mine="@ lane1", theirs="Iron Golem lane0", **DUSK)
_("Shadow Crawler", "= cannot strike @ > base; step @ > 0; = cannot strike @ > their Iron Golem", mine="@ lane1", theirs="Iron Golem lane0")
_("The Man from the Fog", "= cannot strike Zombie > their @; = cannot hit 2 > their @; = cannot play TNT Blast > their @; craft torch > lane2; = can strike Zombie > their @; = can play TNT Blast > their @",
  mine="Zombie lane2", hand="TNT Blast", theirs="@ lane2")
_("Whispering Wraith", "strike @ > base; = their hand: Zombie", mine="@ lane0", their_hand="Zombie, Chest")
_("Whispering Wraith", "strike @ > base; = their hand: Zombie, Chest", mine="@ lane0", theirs="Wall sq0", their_hand="Zombie, Chest")
_("Sleep-Stealer", "strike Zombie > base; = won", mine="@ foe0, Zombie lane0", their_hp=1)
_("Sleep-Stealer", "strike Zombie > base; = gone their Bed", mine="@ lane1, Zombie lane0", their_hp=1)
_("Cave Dweller", "play @ > lane2; strike @ > their Zombie; = gone their Zombie; = hand: @; = @ loses 0", hand="@", theirs="Zombie lane2")
_("Cave Dweller", "strike @ > their Iron Golem; = gone @; = you hold 0", mine="@ lane2", theirs="Iron Golem lane2")
_("Wither Skeleton", "strike @ > their Snow Golem; = their Snow Golem strikes #1 less", mine="@ lane0", theirs="Snow Golem lane0")
_("Herobrine", "play @ > lane2; = dark 0; = dark 1; = gone Furnace, their Beacon, their Torch; = here their Chest", hand="@", mine="Furnace sq1", theirs="Beacon sq4, Torch sq1, Chest sq0", torches=(0, 1), **DUSK)
_("Goatman's Hex", "play @; = their Zombie loses #1; = their Iron Golem loses #1 + #1; = Zombie loses 0", hand="@", mine="Zombie lane0", theirs="Zombie lane0, Iron Golem lane2")
_("Drag to the Dark", "= cannot play @ > their Zombie; play @ > their Iron Golem; = gone their Iron Golem", hand="@", theirs="Zombie lane0, Iron Golem lane2")
_("Fog Roll", "play @; = dark 0; = dark 2; = you hold 2; = can play Zombie > foe1; end; = dark 0; end; = lit 0; = lit 2", hand="@, Zombie", theirs="Torch sq4", torches=(2,))

# ---- what is crafted there
_("Crafting Table", "craft wall > sq1; = you get -1 stone; craft sword; = you get -1 iron; hit 0 > their Iron Golem; = their Iron Golem loses Iron Sword + #4", mine="@ sq0", theirs="Iron Golem lane0")


class Played(Scene):
    def __init__(self, name: str, scene: dict):
        super().__init__(**{k: v.replace("@", name) if isinstance(v, str) else v for k, v in scene.items()})
        self.prints, self.looked = [int(n) for n in re.findall(r"\d+", C.card(name).text)], True

    def step(self, words: str) -> None:
        if words.startswith("= "):
            self.looked = True
            assert self.so(words[2:]), f"not so: {words}; {[(p.owner, p.card.name, p.hp, p.lane, p.sq) for p in self.w.pieces.values()]}"
            return
        if self.looked:
            self.was, self.looked = self.w.copy(), False
        self.do(words)
        if words.startswith("play"):  # what it costs is no part of what it does
            mats = self.was.seats[self.w.me].mats
            mats[:] = [n - paid for n, paid in zip(mats, C.card(re.sub(r"^play |( \d)?( > .*)?$", "", words)).cost)]

    def amount(self, said: str) -> int:
        n = 0
        for sign, one in re.findall(r"([+-]? ?)(#\d|\d+|[A-Z][^+]*?)(?= [+-]|$)", said):
            n += (-1 if "-" in sign else 1) * (self.prints[int(one[1]) - 1] if one[0] == "#" else int(one) if one.isdigit() else C.card(one).atk)
        return n

    def so(self, words: str) -> bool:
        w, (first, _, rest) = self.w, words.partition(" ")
        if first in ("can", "cannot"):
            return self.can(rest) is (first == "can")
        if first in ("gone", "here"):
            return all((self.piece(x) is not None) is (first == "here") for x in names(rest))
        if first in ("lit", "dark"):
            return C.lane_lit(w, int(rest)) is (first == "lit")
        if words in ("night", "day", "won"):
            return w.over == ME if words == "won" else C.night(w) is (words == "night")
        if hand := re.fullmatch(r"(their )?hand: (.*)", words):
            return [w.names[c] for c in w.seats[FOE if hand[1] else ME].hand] == names(hand[2])
        if first in ("you", "they"):
            seat, (verb, _, rest) = int(first == "they"), rest.partition(" ")
            now, was = w.seats[seat], self.was.seats[seat]
            if verb == "hold":
                return len(now.hand) == int(rest)
            if verb in ("lose", "gain"):
                return now.hp - was.hp == self.amount(rest) * (-1 if verb == "lose" else 1)
            got = [a - b for a, b in zip(now.mats, was.mats)]
            if rest.startswith("ground"):
                ground = [C.GROUND[int(lane), 1] for lane in re.findall(r"\d", rest)]
                return all(g >= sum(x) if self.id("Furnace") in w.pieces else g == sum(x) for g, x in zip(got, zip(*ground)))
            n, what = rest.rsplit(" ", 1)
            return self.amount(n) == (now.oil - was.oil if what == "oil" else got[C.MATERIALS.index(what)])
        if there := re.fullmatch(r"(.+) at (lane|sq|foe)(\d)", words):
            m = self.piece(there[1])
            return (m.lane if there[2] == "lane" else m.sq) == int(there[3]) and (there[2] == "foe") == m.inside
        who, verb, rest = re.fullmatch(r"(.+) (loses|gains|strikes) (.+)", words).groups()
        m = self.piece(who)
        if verb == "strikes":
            more, way = rest.rsplit(" ", 1)
            return C.power(w, m) - C.card(re.sub(r"^their | \d$", "", who)).atk == self.amount(more) * (1 if way == "more" else -1)
        left = m.hp if m else C.card(re.sub(r"^their | \d$", "", who)).hp
        before = self.was.pieces[self.id(who)].hp if self.id(who) in self.was.pieces else C.card(re.sub(r"^their | \d$", "", who)).hp
        return left - before == self.amount(rest) * (-1 if verb == "loses" else 1)


# 2026-12-22 (ADDENDUM-11: "the two best cards in my deck do nothing they say"): what a card prints is what it does.
@pytest.mark.parametrize("name, steps, scene", PLAYS)
def test_a_card_does_what_it_prints(name, steps, scene):
    s = Played(name, scene)
    for words in steps.replace("@", name).split("; "):
        s.step(words)


def test_every_card_that_prints_something_is_played_here():
    assert {n for deck in DECKS.values() for n in deck if C.card(n).text} <= {p.values[0] for p in PLAYS}
