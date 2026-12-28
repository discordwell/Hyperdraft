"""A Yu-Gi-Oh! card does what it prints: each card of the five decks played once, step by step, in a duel set up by hand.

"@" is the card itself, "their X" the other side's, "X/set" lies face-down. A step is a move ("attack @ > their Sangan") or, after "=", what is
so now: where cards lie ("= grave: Sangan"), how one stands ("= def: @"), what can be done ("= cannot attack @"), whom it asks for ("-": nobody),
and what became of a life or an ATK ("= they lose 2": twice a number that the card prints; "= you lose their X": the ATK of X).
"""
from __future__ import annotations

import re

import pytest

from src.cards.yugioh.core_decks import CARDS, DECKS
from tests.yugioh_scene import Scene

PLAYS: list = []


def _(name: str, steps: str, first: int = 0, **zones: str) -> None:
    PLAYS.append(pytest.param(name, steps, first, zones, id=f"{name} {sum(p.values[0] == name for p in PLAYS) + 1}"))


ATTACKED = dict(backs="@", theirs="Luster Dragon, Spear Dragon", first=1)  # their Dragons come, and the trap lies there
TYPHOON = "play their Mystical Space Typhoon"

# ---- monsters
_("Airknight Parshath", "attack @ > their Sangan; = they are hurt; = you hold 1", mine="@", theirs="Sangan/def")
_("Amazoness Swords Woman", "attack @ > their Luster Dragon; = grave: @; = they are hurt; = you are unhurt", mine="@", theirs="Luster Dragon")
_("Black Luster Soldier - Envoy of the Beginning", "= cannot call @; = cannot summon @", hand="@", mine="Sangan, Kuriboh", grave="Luster Dragon")
_("Black Luster Soldier - Envoy of the Beginning", "call @; = asks Marshmallon, D.D. Warrior Lady; pick D.D. Warrior Lady; = banished: D.D. Warrior Lady, Sangan; "
  "attack @ > their Spear Dragon; attack @ > their Luster Dragon; = grave: their Spear Dragon, their Luster Dragon",
  hand="@", grave="Marshmallon, D.D. Warrior Lady, Sangan", theirs="Spear Dragon, Luster Dragon")
_("Black Luster Soldier - Envoy of the Beginning", "use @ > their Sangan; = banished: their Sangan; = cannot attack @", mine="@", theirs="Sangan/set")
_("Blade Knight", "= as printed @; set Kuriboh; = stronger @", mine="@", hand="Sangan, Kuriboh")
_("Blizzard Dragon", "use @ > their Blue-Eyes White Dragon; = cannot use @; end; = cannot attack their Blue-Eyes White Dragon; = cannot turn their Blue-Eyes White Dragon; "
  "= can attack their Luster Dragon", mine="@", theirs="Blue-Eyes White Dragon, Luster Dragon")
_("Breaker the Magical Warrior", "summon @; = stronger @; use @ > their Mirror Force; = as printed @; = grave: their Mirror Force; = their field: their Waboku",
  hand="@", their_backs="Mirror Force, Waboku")
_("Caius the Shadow Monarch", "summon @ > Kuriboh; pick their Sangan; = banished: their Sangan; = they lose", hand="@", mine="Kuriboh", theirs="Sangan", their_backs="Waboku")
_("Cannon Soldier", "use @ > Luster Dragon; = they lose; use @ > @; = they lose; = grave: @, Luster Dragon", mine="@, Luster Dragon")
_("Chaos Sorcerer", "= cannot call @", hand="@", grave="Sangan")
_("Chaos Sorcerer", "call @; = cannot use @ > their Kuriboh; use @ > their Luster Dragon; = banished: Sangan, Marshmallon, their Luster Dragon; = cannot attack @",
  hand="@", grave="Sangan, Marshmallon", theirs="Luster Dragon, Kuriboh/set")
_("Command Knight", "= stronger Blade Knight; = cannot attack their Luster Dragon > @; = can attack their Luster Dragon > Blade Knight",
  mine="@, Blade Knight", hand="Sangan, Kuriboh", theirs="Luster Dragon", first=1)
_("Cyber Dragon", "= cannot call @", hand="@")
_("Cyber Dragon", "call @; summon Kuriboh; = field: @, Kuriboh", hand="@, Kuriboh", theirs="Sangan")
_("D.D. Warrior Lady", "attack @ > their Luster Dragon; pick their Luster Dragon; = banished: @, their Luster Dragon", mine="@", theirs="Luster Dragon")
_("D.D. Warrior Lady", "attack @ > their Luster Dragon; pick; = grave: @; = their field: their Luster Dragon", mine="@", theirs="Luster Dragon")
_("Dark Balter the Terrible", "play Metamorphosis > Cyber Dragon, @; = field: @", mine="Cyber Dragon", hand="Metamorphosis", extra="@")
_("Decoy Dragon", "attack their Raiza the Storm Monarch > @; = field: @, Blue-Eyes White Dragon; = grave: their Raiza the Storm Monarch",
  mine="@", theirs="Raiza the Storm Monarch", grave="Blue-Eyes White Dragon, Luster Dragon", first=1)
_("Decoy Dragon", "attack their Raiza the Storm Monarch > @; = grave: @", mine="@", theirs="Raiza the Storm Monarch", grave="Luster Dragon", first=1)
_("Dekoichi the Battlechanted Locomotive", "flip @; = you hold 1", mine="@/set")
_("Des Koala", "flip @; = they lose 3", mine="@/set", their_hand="Sangan, Kuriboh, Waboku")
_("Don Zaloog", "attack @; pick deck; = grave: their Kuriboh, their Waboku; = they hold 1", mine="@", their_hand="Sangan", their_deck="Kuriboh, Waboku")
_("Don Zaloog", "attack @; pick hand; = grave: their Sangan", mine="@", their_hand="Sangan")
_("Elemental HERO Stratos", "summon @; = asks Elemental HERO Wildheart, -; pick Elemental HERO Wildheart; = hand: Elemental HERO Wildheart",
  hand="@", deck="Elemental HERO Wildheart, Don Zaloog", their_backs="Mirror Force")
_("Elemental HERO Stratos", "summon @; pick their Mirror Force; = grave: their Mirror Force; = their field: their Trade-In",
  hand="@", mine="Elemental HERO Wildheart", their_backs="Mirror Force, Trade-In")
_("Elemental HERO Wildheart", "= cannot attack Luster Dragon; attack @ > their Sangan; answer their Mirror Force; = field: @; = grave: Luster Dragon, their Sangan",
  mine="@, Luster Dragon", theirs="Sangan", their_backs="Mirror Force", up="their Gravity Bind")
_("Exiled Force", "use @ > their Blue-Eyes White Dragon; = grave: @, their Blue-Eyes White Dragon", mine="@", theirs="Blue-Eyes White Dragon, Sangan")
_("Five-Headed Dragon", "attack @ > their @; = field: @; = their field: their @", mine="@", theirs="@")
_("Giant Germ", "attack @ > their Luster Dragon; = they lose; pick @ 2; pick @ 3; = atk: @ 2, @ 3", mine="@", theirs="Luster Dragon", deck="@, @, Sangan")
_("Goblin Attack Force", "attack @; = def: @; end; end; = cannot turn @; end; end; = can turn @", mine="@")
_("Gravekeeper's Guard", "flip @; pick their Luster Dragon; = hand: their Luster Dragon", mine="@/set", theirs="Luster Dragon, Sangan")
_("Gravekeeper's Spy", "flip @; = def: Gravekeeper's Guard", mine="@/set", deck="Luster Dragon, Gravekeeper's Guard")
_("Kuriboh", "attack their Luster Dragon; answer @; = grave: @; = you are unhurt; attack their Spear Dragon; = you are hurt", hand="@", theirs="Luster Dragon, Spear Dragon", first=1)
_("Lava Golem", "= cannot call @", hand="@", theirs="Luster Dragon")
_("Lava Golem", "call @; pick their Luster Dragon; pick their Spear Dragon; = their field: @, their Sangan; = grave: their Luster Dragon, their Spear Dragon; end; = they lose",
  hand="@", theirs="Luster Dragon, Spear Dragon, Sangan")
_("Magician of Faith", "flip @; = asks Pot of Greed, Heavy Storm; pick Pot of Greed; = hand: Pot of Greed", mine="@/set", grave="Pot of Greed, Heavy Storm, Sangan")
_("Man-Eater Bug", "attack Luster Dragon > their @; pick Spear Dragon; = grave: Spear Dragon, their @", mine="Luster Dragon, Spear Dragon", theirs="@/set")
_("Marauding Captain", "summon @; = asks Blade Knight, -; pick Blade Knight; end; = can attack their Luster Dragon > @; = cannot attack their Luster Dragon > Blade Knight",
  hand="@, Blade Knight, Cyber Dragon", theirs="Luster Dragon")
_("Marshmallon", "attack Luster Dragon > their @; = you lose; = their field: their @", mine="Luster Dragon", theirs="@/set")
_("Masked Dragon", "attack @ > their Blue-Eyes White Dragon; = asks Decoy Dragon, -; pick Decoy Dragon; = atk: Decoy Dragon",
  mine="@", theirs="Blue-Eyes White Dragon", deck="Luster Dragon, Decoy Dragon, Sangan")
_("Mobius the Frost Monarch", "summon @ > Kuriboh; pick their Mirror Force; pick their Waboku; = grave: their Mirror Force, their Waboku; = their field: their Trade-In",
  hand="@", mine="Kuriboh", their_backs="Mirror Force, Waboku, Trade-In")
_("Mystic Tomato", "attack @ > their Blue-Eyes White Dragon; = asks Sangan, -; pick Sangan; = atk: Sangan", mine="@", theirs="Blue-Eyes White Dragon", deck="Caius the Shadow Monarch, Marshmallon, Sangan")
_("Raiza the Storm Monarch", "summon @ > Kuriboh; pick their Luster Dragon; = deck: their Luster Dragon; end; = hand: their Luster Dragon", hand="@", mine="Kuriboh", theirs="Luster Dragon, Sangan")
# 28: Ring of Destruction, fired at the Raiza that had aimed at it, lay on top of the deck and was drawn again.
_("Raiza the Storm Monarch", "summon their @ > their Kuriboh; pass; answer Ring of Destruction > their @; = grave: Ring of Destruction, their Kuriboh, their @",
  their_hand="@", theirs="Kuriboh", backs="Ring of Destruction", first=1)
_("Sangan", "play Dark Hole; = asks Kuriboh, Spirit Reaper; pick Kuriboh; = hand: Kuriboh", mine="@", hand="Dark Hole", deck="Kuriboh, Luster Dragon, Spirit Reaper")
_("Sinister Serpent", "end; pick yes; = hand: @", grave="@", first=1)
_("Solar Flare Dragon", "end; = they lose 2; = cannot attack their Luster Dragon", mine="@, @", theirs="Luster Dragon")
_("Spear Dragon", "attack @ > their Mystic Tomato; = they are hurt; = def: @", mine="@", theirs="Mystic Tomato/def")
_("Spirit Reaper", "attack @; = grave: their Sangan", mine="@", their_hand="Sangan")
_("Spirit Reaper", "attack Luster Dragon > their @; = their field: their @; play Book of Moon > their @; = grave: their @", mine="Luster Dragon", hand="Book of Moon", theirs="@")
_("Stealth Bird", "flip @; = they lose; use @; = set: @; = cannot flip @; end; end; flip @; = they lose", mine="@/set")
_("The White Stone of Legend", "play Dark Hole; = hand: Blue-Eyes White Dragon", mine="@", hand="Dark Hole", deck="Kuriboh, Blue-Eyes White Dragon")
_("The White Stone of Legend", "play Lightning Vortex; = hand: Blue-Eyes White Dragon", hand="Lightning Vortex, @", theirs="Luster Dragon", deck="Kuriboh, Blue-Eyes White Dragon")
_("Thestalos the Firestorm Monarch", "summon @ > Kuriboh; = grave: their Cyber Dragon; = they lose 5", hand="@", mine="Kuriboh", their_hand="Cyber Dragon")
_("Thousand-Eyes Restrict", "use @ > their Blue-Eyes White Dragon; = cannot attack Luster Dragon; = cannot turn Luster Dragon; attack @ > their Spear Dragon; = grave: their Spear Dragon; "
  f"end; {TYPHOON} > their Blue-Eyes White Dragon; = field: @; = as printed @", mine="@, Luster Dragon", theirs="Blue-Eyes White Dragon, Spear Dragon", their_hand="Mystical Space Typhoon")
_("Treeborn Frog", "call @; = field: @", grave="@")
_("Treeborn Frog", "= cannot call @", grave="@", backs="Waboku")
_("Tribe-Infecting Virus", "use @ > Dragon; pick Kuriboh; = grave: Kuriboh, their Luster Dragon, their Spear Dragon; = their field: their Blade Knight; = can use @",
  mine="@", hand="Sangan, Kuriboh", theirs="Luster Dragon, Spear Dragon, Blade Knight")
_("Warrior Lady of the Wasteland", "attack @ > their Luster Dragon; = asks Exiled Force, -; pick Exiled Force; = atk: Exiled Force",
  mine="@", theirs="Luster Dragon", deck="Don Zaloog, Goblin Attack Force, Exiled Force")

# ---- spells
_("Ancient Rules", "= cannot play @", hand="@, Luster Dragon, Raiza the Storm Monarch")
_("Ancient Rules", "play @ > Blue-Eyes White Dragon; = can attack Blue-Eyes White Dragon; = can summon Sangan", hand="@, Blue-Eyes White Dragon, Sangan")
_("Book of Moon", "attack their Luster Dragon > Sangan; answer @ > their Luster Dragon; = field: Sangan; = set: their Luster Dragon", mine="Sangan", **ATTACKED)
_("Brain Control", "play @ > their Luster Dragon; = you lose; attack their Luster Dragon; = they are hurt; end; = their field: their Luster Dragon", hand="@", theirs="Luster Dragon")
_("Cards of Consonance", "= cannot play @", hand="@, Masked Dragon, Sangan")
_("Cards of Consonance", "play @; = grave: The White Stone of Legend; = you hold 2", hand="@, The White Stone of Legend")
_("Chain Strike", "= cannot play @; play Trade-In; answer @; = they lose 2; = you hold 2", hand="@, Trade-In, Blue-Eyes White Dragon")
_("Dark Hole", "play @; = grave: Luster Dragon, their Spear Dragon, their Kuriboh", hand="@", mine="Luster Dragon", theirs="Spear Dragon, Kuriboh/set")
_("Dragon's Mirror", "= cannot play @", hand="@", mine="Luster Dragon", grave="Spear Dragon, Masked Dragon, Decoy Dragon", extra="Five-Headed Dragon")
_("Dragon's Mirror", "play @; = banished: Luster Dragon, Spear Dragon, Masked Dragon, Decoy Dragon, Blizzard Dragon; = field: Five-Headed Dragon",
  hand="@", mine="Luster Dragon", grave="Spear Dragon, Masked Dragon, Decoy Dragon, Blizzard Dragon", extra="Five-Headed Dragon")
_("Enemy Controller", "attack their Luster Dragon > Sangan; answer @ > their Luster Dragon; = def: their Luster Dragon; = field: Sangan", mine="Sangan", **ATTACKED)
_("Enemy Controller", "play @ > Kuriboh, their Luster Dragon; = grave: Kuriboh; = field: their Luster Dragon; end; = their field: their Luster Dragon", hand="@", mine="Kuriboh", theirs="Luster Dragon")
_("Graceful Charity", "play @; pick Sangan; pick Kuriboh; = hand: Waboku, Luster Dragon; = you hold 2", hand="@, Sangan", deck="Kuriboh, Waboku, Luster Dragon")
_("Heavy Storm", "play @; = grave: Waboku, their Mirror Force, their Gravity Bind", hand="@", backs="Waboku", their_backs="Mirror Force", up="their Gravity Bind")
_("Lightning Vortex", "play @; pick Kuriboh; = grave: Kuriboh, their Luster Dragon, their Spear Dragon; = their field: their Sangan", hand="@, Sangan, Kuriboh", theirs="Luster Dragon, Spear Dragon/def, Sangan/set")
_("Messenger of Peace", "play @; end; = cannot attack their Luster Dragon; = can attack their Sangan; end; pick yes; = you lose; end; end; pick; = grave: @", hand="@", theirs="Luster Dragon, Sangan")
_("Metamorphosis", "= cannot play @ > Luster Dragon; play @ > Kuriboh, Thousand-Eyes Restrict; = grave: Kuriboh; = field: Thousand-Eyes Restrict",
  hand="@", mine="Kuriboh, Luster Dragon", extra="Thousand-Eyes Restrict")
_("Monster Reborn", "= cannot play @ > their Lava Golem; play @ > their Blue-Eyes White Dragon, def; = field: their Blue-Eyes White Dragon; = def: their Blue-Eyes White Dragon",
  hand="@", their_grave="Blue-Eyes White Dragon, Lava Golem")
_("Mystical Space Typhoon", "play @ > their Waboku; = grave: their Waboku; = their field: their Mirror Force", hand="@", their_backs="Mirror Force, Waboku")
_("Nobleman of Crossout", "play @ > their Des Koala; = banished: Des Koala, their Des Koala, their Des Koala 2", hand="@", theirs="Des Koala/set", deck="Des Koala", their_deck="Des Koala")
_("Poison of the Old Man", "play @ > hurt; = they lose; = you are unhurt", hand="@")
_("Poison of the Old Man", "play @ > heal; = you gain", hand="@")
_("Premature Burial", f"play @ > Luster Dragon; = you lose; = atk: Luster Dragon; end; {TYPHOON} > @; = grave: Luster Dragon", hand="@", grave="Luster Dragon", their_hand="Mystical Space Typhoon")
_("Reinforcement of the Army", "play @; = asks Blade Knight, Exiled Force; pick Exiled Force; = hand: Exiled Force", hand="@", deck="Blade Knight, Sangan, Exiled Force")
_("Scapegoat", "end; answer @; = you have 4 Sheep Token", backs="@", first=1)
_("Smashing Ground", "= cannot play @ > their Luster Dragon; play @ > their Blue-Eyes White Dragon; = grave: their Blue-Eyes White Dragon", hand="@", theirs="Luster Dragon, Blue-Eyes White Dragon")
_("Snatch Steal", f"play @ > their Luster Dragon; = field: their Luster Dragon; end; = they gain; {TYPHOON} > @; = their field: their Luster Dragon",
  hand="@", theirs="Luster Dragon", their_hand="Mystical Space Typhoon")
_("Soul Exchange", "play @ > their Blue-Eyes White Dragon; summon Mobius the Frost Monarch > their Blue-Eyes White Dragon; = grave: their Blue-Eyes White Dragon; "
  "= cannot attack Mobius the Frost Monarch", hand="@, Mobius the Frost Monarch", theirs="Blue-Eyes White Dragon")
_("Stamping Destruction", "= cannot play @", hand="@", mine="Sangan", their_backs="Waboku")
_("Stamping Destruction", "play @ > their Waboku; = grave: their Waboku; = they lose", hand="@", mine="Spear Dragon", their_backs="Waboku")
_("Swords of Revealing Light", "play @; = def: their Dekoichi the Battlechanted Locomotive" + "; end; = cannot attack their Luster Dragon; end" * 3 + "; = grave: @; end; = can attack their Luster Dragon",
  hand="@", theirs="Luster Dragon, Dekoichi the Battlechanted Locomotive/set")
_("The A. Forces", "play @; = stronger Exiled Force 2; = as printed Sangan", hand="@", mine="Exiled Force, Don Zaloog, Sangan")
_("Trade-In", "= cannot play @", hand="@, Luster Dragon")
_("Trade-In", "play @; = grave: Blue-Eyes White Dragon; = you hold 2", hand="@, Blue-Eyes White Dragon")
_("Wave-Motion Cannon", "play @; = cannot use @; end; end; end; end; use @; = they lose 2; = grave: @", hand="@")

# ---- traps
_("Bottomless Trap Hole", "summon their Luster Dragon; answer @; = banished: their Luster Dragon", backs="@", their_hand="Luster Dragon", first=1)
_("Bottomless Trap Hole", "summon their Sangan; = cannot answer @", backs="@", their_hand="Sangan", first=1)
_("Call of the Haunted", f"play @ > Luster Dragon; = atk: Luster Dragon; end; {TYPHOON} > @; = grave: Luster Dragon", backs="@", grave="Luster Dragon", their_hand="Mystical Space Typhoon")
_("Ceasefire", "play @; = they lose 2; = they hold 0; = def: their Dekoichi the Battlechanted Locomotive", backs="@", mine="Sangan", theirs="Luster Dragon, Dekoichi the Battlechanted Locomotive/set")
_("Compulsory Evacuation Device", "attack their Luster Dragon; answer @ > their Luster Dragon; = hand: their Luster Dragon; = you are unhurt", **ATTACKED)
_("Dimension Wall", "attack their Luster Dragon; answer @; = they lose their Luster Dragon; = you are unhurt", **ATTACKED)
_("Gravity Bind", "attack their Luster Dragon; answer @; = you are unhurt; = cannot attack their Spear Dragon; = can attack their Kuriboh", backs="@", theirs="Luster Dragon, Spear Dragon, Kuriboh", first=1)
_("Just Desserts", "end; answer @; = they lose 2", **ATTACKED)
_("Magic Cylinder", "attack their Luster Dragon; answer @; = they lose their Luster Dragon; = you are unhurt", **ATTACKED)
_("Mirror Force", "attack their Luster Dragon; answer @; = grave: their Luster Dragon, their Spear Dragon; = their field: their Sangan; = you are unhurt",
  backs="@", theirs="Luster Dragon, Spear Dragon, Sangan/def", first=1)
_("Nightmare Wheel", "attack Luster Dragon > their Sangan; answer their @ > Luster Dragon; = cannot attack Luster Dragon; = can attack Spear Dragon; end; = you lose; end; = cannot turn Luster Dragon",
  mine="Luster Dragon, Spear Dragon", theirs="Sangan", their_backs="@")
_("Ojama Trio", "play @; = they have 3 Ojama Token", backs="@")
_("Raigeki Break", "attack their Luster Dragon; answer @ > their Spear Dragon; pick Sangan; = grave: Sangan, their Spear Dragon", hand="Sangan, Kuriboh", **ATTACKED)
_("Ring of Destruction", "play @ > their Luster Dragon; = grave: their Luster Dragon; = you lose their Luster Dragon; = they lose their Luster Dragon", backs="@", theirs="Luster Dragon")
_("Sakuretsu Armor", "attack their Luster Dragon; answer @; = grave: their Luster Dragon; = their field: their Spear Dragon; = you are unhurt", **ATTACKED)
_("Secret Barrel", "play @; = they lose 4", backs="@", theirs="Luster Dragon", their_hand="Sangan, Kuriboh", their_backs="Waboku")
_("Torrential Tribute", "summon their Luster Dragon; answer @; = grave: Kuriboh, their Luster Dragon, their Spear Dragon", backs="@", mine="Kuriboh", theirs="Spear Dragon", their_hand="Luster Dragon", first=1)
_("Waboku", "attack their Luster Dragon > Sangan; answer @; attack their Spear Dragon > Sangan; = field: Sangan; = you are unhurt", mine="Sangan", **ATTACKED)

# ---- what went wrong
# 22: Metamorphosis made a Sheep into Thousand-Eyes Restrict on the turn of the Scapegoat, against the printed card. Nobody else comes on that turn, out of the deck
# neither, and a monster may still be set.
_("Scapegoat", "play @; = cannot summon Marauding Captain; = cannot call Treeborn Frog; = cannot play Metamorphosis; = cannot play Monster Reborn; set Marauding Captain; end; end; "
  "= can play Metamorphosis; = can flip Marauding Captain", hand="@, Marauding Captain, Metamorphosis, Monster Reborn", extra="Thousand-Eyes Restrict", grave="Luster Dragon, Treeborn Frog")
_("Scapegoat", "attack their Luster Dragon > Mystic Tomato; answer @; = grave: Mystic Tomato; = you have 4 Sheep Token", mine="Mystic Tomato", deck="Sangan", **ATTACKED)
_("Scapegoat", "summon Sangan; = cannot play @", hand="@, Sangan")
# 22: taken after it had attacked for its owner, it was refused: "It has attacked".
_("Snatch Steal", "attack their Luster Dragon; end; play @ > their Luster Dragon; = can attack their Luster Dragon", hand="@", theirs="Luster Dragon", first=1)
# 22: Mystic Tomato fell while a 5000 had not struck yet, and every monster it had to bring was the end. Of two Germs one may stay away.
_("Mystic Tomato", "attack their Luster Dragon > @; = asks Sangan, -; pick; = deck: Sangan", mine="@", deck="Sangan", theirs="Luster Dragon, Five-Headed Dragon", first=1)
_("Giant Germ", "attack their Luster Dragon > @; pick @ 2; pick; = atk: @ 2; = deck: @ 3", mine="@", deck="@, @", theirs="Luster Dragon", first=1)
# 22: 100 a turn were taken without a word, also from who wanted to be rid of it; the Serpent came back unasked. What has a drawback can be refused (ADDENDUM-40).
_("Sinister Serpent", "end; = asks yes, -; pick; = grave: @", grave="@", first=1)
_("Messenger of Peace", "end; = asks yes, -", up="@", first=1)
# 25: Raiza put her player's own trap on the deck, and nobody had been asked.
_("Raiza the Storm Monarch", "summon @ > Kuriboh; = asks Waboku, -; pick; = field: Waboku", hand="@", mine="Kuriboh", backs="Waboku")
_("Raiza the Storm Monarch", "summon @ > Kuriboh; = asks Sangan, Waboku, -", hand="@", mine="Kuriboh, Sangan", backs="Waboku")
_("Man-Eater Bug", "flip @; = asks @, -; pick; = atk: @", mine="@/set")
# 22: a monster that Blizzard Dragon had frozen came back out of the hand still frozen.
_("Blizzard Dragon", "use @ > their Luster Dragon; play Compulsory Evacuation Device > their Luster Dragon; end; summon their Luster Dragon; = can attack their Luster Dragon",
  mine="@", theirs="Luster Dragon", backs="Compulsory Evacuation Device")


class Played(Scene):
    def __init__(self, name: str, first: int, zones: dict[str, str]):
        super().__init__(first=first, **{zone: names.replace("@", name).split(", ") for zone, names in zones.items()})
        self.prints, self.was = [int(n) for n in re.findall(r"\d+", CARDS[name].text) if int(n) >= 100], self.life

    def step(self, words: str) -> None:
        if words.startswith("= "):
            assert self.so(words[2:]), f"not so: {words}; {self.life=}, {self.asked=}, {self.options=}"
            return
        verb, _, rest = words.partition(" ")
        if verb == "pick":
            self.pick(*([rest] if rest else []))
        else:
            card, _, picks = rest.partition(" > ")
            self.do(verb, card, *(picks.split(", ") if picks else []))

    def so(self, words: str) -> bool:
        first, _, rest = words.partition(" ")
        if first in ("can", "cannot"):
            verb, _, rest = rest.partition(" ")
            card, _, picks = rest.partition(" > ")
            return self.can(verb, card, *(picks.split(", ") if picks else [])) is (first == "can")
        if first == "asks":
            return self.options == {None if one == "-" else one for one in rest.split(", ")}
        if words.startswith("as printed "):
            return self.atk(rest[8:]) == CARDS[rest[8:]].atk
        if first == "stronger":
            card, _, times = re.fullmatch(r"(.+?)( (\d))?", rest).groups()
            return self.atk(card) - CARDS[card].atk in [n * int(times or 1) for n in self.prints]
        if first in ("you", "they"):
            seat, (verb, _, rest) = int(first == "they"), rest.partition(" ")
            if verb == "hold":
                return self.held(seat) == int(rest)
            if verb == "have":
                return len(self.tokens(seat, rest[2:])) == int(rest[0])
            change, self.was = self.life[seat] - self.was[seat], tuple(now if s == seat else was for s, (was, now) in enumerate(zip(self.was, self.life)))
            if verb == "are":
                return change < 0 if rest == "hurt" else change == 0
            by = [CARDS[self.d.name[rest]].atk] if rest in self.d.name else [n * int(rest or 1) for n in self.prints]
            return change in ([-n for n in by] if verb == "lose" else by)
        place, _, cards = words.partition(": ")
        return all((self.stands(c) if place in ("atk", "def", "set") else self.at(c)) == place for c in cards.split(", "))


# 22 (ADDENDUM-11: "the two best cards in my deck do nothing they say"): what a card prints is what it does.
@pytest.mark.parametrize("name, steps, first, zones", PLAYS)
def test_a_card_does_what_it_prints(name, steps, first, zones):
    s = Played(name, first, zones)
    for words in steps.replace("@", name).split("; "):
        s.step(words)


def test_every_card_that_prints_something_is_played_here():
    assert {n for deck in DECKS.values() for n in (*deck.main, *deck.extra) if CARDS[n].text} <= {p.values[0] for p in PLAYS}
