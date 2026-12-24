"""Mage: the moon's scholars. Every card you burn goes off, and goes off again."""
from src.cards.hearth.kit import *

M = "Mage"

hero(M, "Ayame of the Moon", "kamigawa/cloud_cuckoo_land", "Burn a card and it often deals damage at once. Other cards make that happen again.",
     across="They burn a card and it often deals damage at once. Other cards make that happen again.")
power(M, "Moonbeam", 2, "Deal 1 damage to any target.", "kamigawa/patron_of_the_moon",
      lambda g, me, src, t: g.hit(t, 1, g.sides[me].power_id, me), "any:character",
      across="They deal 1 damage to any target.")

spell(M, "moon_spark", "Moon Spark", 1, "Deal {3} damage to a minion. Ember: Deal 1 damage to any target.",
      "kamigawa/force_spike", lambda g, me, src, t: g.hit(t, 3, src.id, me, spell=True), "any:minion",
      ember=lambda g, me, card, t: g.hit(t, 1, card.id, me), ember_target="any:character",
      across="They deal {3} damage to a minion. Ember: They deal 1 damage to any target.")

spell(M, "star_charts", "Star Charts", 3, "Burn a card. Its Ember happens twice.", "kamigawa/reality_chip_bearer",
      lambda g, me, src, t: g.question(me, "star_charts", "Which card do you burn?", cards=g.sides[me].hand, into="hearth"),
      chosen=lambda g, me, ask, id: g.burn_from_hand(me, id, more=1),
      playable=lambda g, me: None if len(g.sides[me].hand) > 1 else "You have no other card",
      across="They burn a card. Its Ember happens twice.")


def _cold_moon(g, me, src, t):
    for m in g.sides[1 - me].board[:]:
        g.hit(m.id, 1, src.id, me, spell=True)
        g.freeze(m.id)


spell(M, "cold_moon", "Cold Moon", 3, "Deal {1} damage to all enemy minions and Freeze them. Ember: Freeze an enemy minion.",
      "kamigawa/eye_of_nowhere_diviner", _cold_moon, ember=lambda g, me, card, t: t and g.freeze(t),
      ember_target="foe:minion",
      across="They deal {1} damage to all your minions and Freeze them. Ember: They Freeze one of your minions.")


def _wave(n, spell):
    def do(g, me, src, t):
        for m in g.sides[1 - me].board[:]:
            g.hit(m.id, n, src.id, me, spell=spell)
    return do


spell(M, "rising_tide", "Rising Tide", 6,
      "Deal {4} damage to all enemy minions. Ember: Deal 1 damage to all enemy minions.", "kamigawa/tide_of_knowledge",
      _wave(4, True), ember=_wave(1, False),
      across="They deal {4} damage to all your minions. Ember: They deal 1 damage to all your minions.")

spell(M, "falling_star", "Falling Star", 4, "Deal {6} damage to any target. Ember: Deal 2 damage to the enemy hero.",
      "kamigawa/cancel", lambda g, me, src, t: g.hit(t, 6, src.id, me, spell=True), "any:character",
      ember=lambda g, me, card, t: g.hit(foe_hero(g, me), 2, card.id, me),
      across="They deal {6} damage to any target. Ember: They deal 2 damage to your hero.")

minion(M, "cloud_reader", "Cloud Reader", 2, 2, 2, "Your spells deal 1 more damage. Glow: The same.",
       "kamigawa/soratami_savant", spell_damage=1, glow={"spell_damage": 1},
       across="Their spells deal 1 more damage. Glow: The same.")


def _lantern_moth(g, me, m, seat, info):
    for _ in range(3 if seat == me else 0):
        if not g.over:
            g.hit(g.pick(foes(g, me)), 1, m.id, me)
            g.settle()


minion(M, "sky_dancer", "Sky Dancer", 3, 2, 4, "After you burn a card, deal 3 damage split at random among all enemies.",
       "kamigawa/soratami_cloudskater", on={"burned": _lantern_moth}, worth=3,
       across="After they burn a card, they deal 3 damage split at random among your hero and all your minions.")


def _echo(g, me, src, t):
    stone = next((s for s in g.sides[me].hearth if s.card.id == t), None)
    if stone is not None:
        g.ember_somewhere(me, stone.card)


spell(M, "echo", "Echo", 1, "A card in your hearth does its Ember again." " Ember: Deal 1 damage to any target.",
      "kamigawa/reverberate", _echo, "own:stone",
      target_if=lambda g, me, s: s.card.d.ember is not None,
      ember=lambda g, me, card, t: g.hit(t, 1, card.id, me), ember_target="any:character",
      across="A card in their hearth does its Ember again. Ember: They deal 1 damage to any target.")

minion(M, "moonlit_warden", "Moonlit Warden", 4, 3, 5,
       "Freezes whatever it damages. Glow: Your Embers freeze what they damage.", "kamigawa/soratami_mirror_guard",
       on={"freezes": True}, glow={"chill": True}, worth=1,
       across="Freezes whatever it damages. Glow: Their Embers freeze what they damage.")

minion(M, "mirror_twin", "Mirror Twin", 4, 3, 4, "Your Embers happen twice.", "kamigawa/higure_mirror_reflection",
       on={"embers": 1}, worth=2,
       across="Their Embers happen twice.")

minion(M, "scroll_keeper", "Scroll Keeper", 5, 3, 5, "When played: Copy a spell in your hearth into your hand. It costs 3 less.",
       "kamigawa/tamiyo_field_researcher", target="own:stone", target_if=lambda g, me, s: s.card.d.kind == "spell",
       play=lambda g, me, m, t: t and g.give(me, g.make(next(s for s in g.sides[me].hearth if s.card.id == t).card.key)._replace(less=3)),
       across="When played: They copy a spell in their hearth into their hand. It costs 3 less.")


def _moon_queen(g, me, m, t):
    for card in stones(g, me, lambda c: c.d.ember is not None):
        if g.over:
            return
        spec = card.d.ember_target
        at = g.targets("foe:" + spec.split(":")[1], me) if spec else [0]
        if at:
            g.ember(me, card, g.pick(at))


minion(M, "moon_queen", "The Moon Queen", 9, 6, 6,
       "Costs 1 less for each Ember in your hearth. When played: They all happen again, at random enemies. When this dies, it becomes a stone in your hearth.",
       "kamigawa/the_wandering_emperor_cloud_sovereign", play=_moon_queen, dies=to_ashes,
       price=lambda g, me, card: len(stones(g, me, lambda c: c.d.ember is not None)),
       across="Costs 1 less for each Ember in their hearth. When played: These all happen again, aimed at random at your hero and your minions. When this dies, it becomes a stone in their hearth.")
