"""Paladin: the castle. Candles in the hearth turn a crowd of retainers into an army."""
from src.cards.hearth.kit import *

P = "Paladin"
R = "retainer"

hero(P, "Lady Shirogane", "kamigawa/the_wandering_emperor", "Summon small soldiers turn after turn. Your other cards make those soldiers stronger. Wins late.",
     across="They summon small soldiers turn after turn. Their other cards make those soldiers stronger. They win late.")
token(P, R, "Retainer", 1, 1, 1, "", "kamigawa/kondas_hatamoto")


def _lights(g, me, card):
    """The Glows in the hearth."""
    return sum(1 for x in g.sides[me].hearth if not x.down and (x.card.d.glow is not None or x.card.d.glow_aura is not None))


power(P, "Call a Retainer", 3, "Summon a 1/1 Retainer. Costs 1 less for each Glow in your hearth.", "kamigawa/devoted_retainer",
      lambda g, me, src, t: g.summon(me, R, 2 if g.lit(me, "levy") else 1), price=_lights,
      playable=lambda g, me: None if len(g.sides[me].board) < 6 else "Your side is full",
      across="They summon a 1/1 Retainer. Costs 1 less for each Glow in their hearth.")


def retainers(g, me):
    return [m for m in g.sides[me].board if m.key == R]


minion(P, "banner_bearer", "Banner Bearer", 2, 2, 2,
       "Your other minions have +1 Attack. Glow: Your Retainers have +1 Attack.", "kamigawa/kondas_banner_bearer",
       aura=lambda g, me, self, m: 1 if m is not self else 0, glow_aura=lambda g, me, stone, m: 1 if m.key == R else 0,
       worth=1,
       across="Their other minions have +1 Attack. Glow: Their Retainers have +1 Attack.")

spell(P, "muster", "Muster", 3, "Summon three Retainers. Ember: Summon a Retainer.", "kamigawa/imperial_recovery_unit",
      lambda g, me, src, t: g.summon(me, R, 3), ember=lambda g, me, card, t: g.summon(me, R), playable=no_room,
      across="They summon three Retainers. Ember: They summon a Retainer.")

def _arrives(atk, hp, kw):
    """What a Retainer gets as it is summoned."""
    def do(g, me, it, seat, info):
        if seat == me and info["minion"].key == R:
            g.buff(info["minion"], atk, hp, kw)
    return do


minion(P, "drill_captain", "Drill Captain", 4, 4, 4,
       "When played: Give your Retainers +1/+1. Glow: Your Retainers arrive with +1 Health.", "kamigawa/asari_captain",
       play=lambda g, me, m, t: [g.buff(x, 1, 1) for x in retainers(g, me)], glow={"summoned": _arrives(0, 1, 0)},
       across="When played: They give their Retainers +1/+1. Glow: Their Retainers arrive with +1 Health.")

minion(P, "candle_priestess", "Candle Priestess", 3, 2, 4,
       "At the end of your turn, restore 2 Health to your hero and your minions. Glow: When the enemy's turn ends and you have no minion, summon two Retainers.",
       "ravnica/selesnya_evangel",
       on={"end": lambda g, me, m, seat, info: seat == me and [g.heal(i, 2, me) for i in (own_hero(g, me), *(x.id for x in g.sides[me].board))]},
       glow={"end": lambda g, me, stone, seat, info: seat != me and not g.sides[me].board and g.summon(me, R, 2)}, worth=1,
       across="At the end of their turn, they restore 2 Health to their hero and their minions. Glow: When your turn ends and they have no minion, they summon two Retainers.")


def _shielded(g, me, m, t):
    _, x = g.minion(t)
    if x is not None:
        g.buff(x, 0, 0, 8)  # Shield


minion(P, "fox_guard", "Fox Guard", 2, 2, 2,
       "Taunt. When played: Give another of your minions Shield. Glow: Your Retainers arrive with Taunt.",
       "kamigawa/inari_ascendant_foxguard", "Taunt", target="own:minion", play=_shielded, glow={"summoned": _arrives(0, 0, 1)},
       across="Taunt. When played: They give another of their minions Shield. Glow: Their Retainers arrive with Taunt.")


def _oath(a, h):
    def do(g, me, src, t):
        _, m = g.minion(t)
        if m is not None:
            g.buff(m, a, h)
    return do


spell(P, "oath", "Golden Oath", 4, "Give a minion +4/+4. Ember: Give one of your minions +1/+1.",
      "kamigawa/otherworldly_journey", _oath(4, 4), "any:minion", ember=_oath(1, 1), ember_target="own:minion", aim="own",
      across="They give a minion +4/+4. Ember: They give one of their minions +1/+1.")


def _dawn(g, me, src, t):
    for i in foes(g, me):
        g.hit(i, 2, src.id, me, spell=True)


spell(P, "dawn", "Break of Day", 4, "Deal {2} damage to all enemies.", "kamigawa/plains_sanctified_ground", _dawn,
      across="They deal {2} damage to your hero and all your minions.")


def _humble(g, me, src, t):
    _, m = g.minion(t)
    if m is not None:
        m.atk = m.hp = m.top = 1
        m.temp = 0
        g.note("buff", id=m.id, atk=0, hp=0)


spell(P, "lay_down_arms", "Lay Down Arms", 2, "Change a minion's Attack and Health to 1.",
      "kamigawa/swords_to_plowshares", _humble, "any:minion",
      across="They change a minion's Attack and Health to 1.")


def _loyal(g, me, m, seat, info):
    if seat == me and info["minion"].key == R:
        g.buff(m, 1, 1)


minion(P, "loyal_hound", "Loyal Hound", 1, 1, 2, "After you summon a Retainer, gain +1/+1.", "kamigawa/isamaru_hound_of_konda",
       on={"summoned": _loyal}, worth=2,
       across="After they summon a Retainer, this gains +1/+1.")


minion(P, "sworn_brothers", "Sworn Brothers", 5, 3, 3, "Shield. When played: Summon a copy of this.",
       "kamigawa/brothers_yamazaki", "Shield", play=lambda g, me, m, t: g.summon(me, "sworn_brothers"),
       across="Shield. When played: They summon a copy of this.")


minion(P, "field_marshal", "The Field Marshal", 6, 5, 5,
       "Your Retainers arrive with Rush and Shield. Glow: They arrive with Rush.", "kamigawa/general_fumiko",
       on={"summoned": _arrives(0, 0, 2 | 8)}, glow={"summoned": _arrives(0, 0, 2)}, worth=2,
       across="Their Retainers arrive with Rush and Shield. Glow: These arrive with Rush.")

minion(P, "castle_lord", "Lord of the Castle", 8, 6, 6, "When played: Fill your side with Retainers. They gain Shield. Glow: Your hero power calls two Retainers.",
       "kamigawa/konda_lord_of_eiganjo", glow={"levy": True},
       play=lambda g, me, m, t: (g.summon(me, R, 6), [setattr(x, "kw", x.kw | 8) for x in retainers(g, me)]),
       across="When played: They fill their side with Retainers. These gain Shield. Glow: Their hero power calls two Retainers.")
