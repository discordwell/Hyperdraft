"""Decks and cards to try, laid over the served ones before the match processes start."""
from dataclasses import replace
from functools import partial
from src.cards.depths.fleets import FLEETS, CARDS, cards as K

def swap(deck, **n):
    """swap("carrier", LIGHT_CARRIER=1, CRASH_BOAT=3): so many of each"""
    fleet = FLEETS[deck]; held = {c.name: [c, k] for c, k in fleet.list}
    for name, k in n.items():
        card = getattr(K, name); held.setdefault(card.name, [card, 0])[1] = k
    made = tuple((c, k) for c, k in held.values() if k); assert sum(k for _, k in made) == 30, (deck, sum(k for _, k in made))
    FLEETS[deck] = replace(fleet, list=made)

def alter(name, **what):
    """a printed thing of a card, in place"""
    card = getattr(K, name)
    for k, v in what.items(): object.__setattr__(card, k, v)

def number(name, moment, n):
    """the number an effect is given"""
    card = getattr(K, name); on = dict(card.on); on[moment] = partial(on[moment].func, n=n) if isinstance(on[moment], partial) else on[moment]; object.__setattr__(card, "on", on)

def served(): pass

def admiral1(): swap("wolfpack", WOLF_ADMIRAL=1, HAMMERHEAD=2)
def nopack(): alter("WOLF_ADMIRAL", keys=K.WOLF_ADMIRAL.keys - {"pack"})
def den(): swap("silent", COLD_LAYER=2, LISTENING_POST=3, MAGNETIC_MINE=1, OPERATIONAL_BRIEF=1)
def den2(): swap("silent", COLD_LAYER=2, LISTENING_POST=3, MAGNETIC_MINE=1, DIESEL_WHISPER=2)
def hk3(): swap("carrier", HUNTER_KILLER=3, PATROL_BOMBER=1)
def cp3(): swap("deep", CHARGE_PATTERN=3, TWIN_SCREWS=1)
def cp4(): number("CHARGE_PATTERN", "play", 4)
def adm5(): alter("WOLF_ADMIRAL", torpedoes=5)
def deep3(): swap("deep", CHARGE_PATTERN=3, TWIN_SCREWS=1, DEEP_LURKER=3, SALVAGE_DIVER=1)
def cp1t(): alter("CHARGE_PATTERN", torpedoes=1)
def sil3(): swap("silent", LISTENING_POST=3, MAGNETIC_MINE=1, RUBBER_DECOY=2, OPERATIONAL_BRIEF=1)
def cold(): swap("silent", COLD_LAYER=2, MAGNETIC_MINE=1)
def bath(): swap("deep", BATHYSCAPHE=3, TWIN_SCREWS=1)

def sweep(): alter("SATURATION_STRIKE", torpedoes=1)
def ss1(): swap("wolfpack", SATURATION_STRIKE=1, HAMMERHEAD=2)
def adm1(): swap("wolfpack", WOLF_ADMIRAL=1, LONG_HUNTER=2)
def adm1h(): swap("wolfpack", WOLF_ADMIRAL=1, HAMMERHEAD=2)
def adm1c(): swap("wolfpack", WOLF_ADMIRAL=1, COASTAL_RAIDER=3)
def r3(): deep3(); cp4(); cp1t(); hk3(); sil3()

def lay(name):
    for part in name.split("+"): globals()[part]()

def ph3(): swap("silent", LISTENING_POST=3, MAGNETIC_MINE=1, RUBBER_DECOY=2, OPERATIONAL_BRIEF=1, PHANTOM=3, DIESEL_WHISPER=2)
def nhph(): swap("silent", NIGHT_HUNTER=2, PHANTOM=3)
def nhbr(): swap("silent", NIGHT_HUNTER=2, OPERATIONAL_BRIEF=2)
def whdraw():
    whisper = K.WHISPER_BELOW.on["play"]
    def play(sea, me): whisper(sea, me); sea.draw(me)
    alter("WHISPER_BELOW", on={"play": play}, text="All your boats go dark. Draw a card.")
