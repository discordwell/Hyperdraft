"""Rogue: the ninja. In and out of the fire: many small cards in one turn."""
from src.cards.hearth.kit import *

R = "Rogue"
_after = lambda g, me, t: g.sides[me].played > 0

hero(R, "Kuro Nightblade", "kamigawa/kaito_shizuki", "Take burned cards back into your hand. Play several cards in one turn: the later ones are stronger.",
     across="They take burned cards back into their hand. They play several cards in one turn: the later ones are stronger.")
weapon(R, "dagger", "Dagger", 1, 1, 2, "", "kamigawa/sai_of_the_shinobi", token=True)


def _out(g, me, src, t):
    g.take_back(me, t)
    g.sides[me].extra_burns -= 1


power(R, "Out of the Fire", 1, "Take a card back from your hearth. You may burn one more card this turn.",
      "kamigawa/satoru_umezawa", _out, "own:stone",
      playable=lambda g, me: "Your hand is full" if len(g.sides[me].hand) >= 10 else None,
      across="They take a card back from their hearth. They may burn one more card this turn.")

spell(R, "first_strike", "Throwing Stars", 0, "Deal {2} damage to an unhurt minion.", "kamigawa/throwing_stars",
      lambda g, me, src, t: g.hit(t, 2, src.id, me, spell=True), "any:minion",
      target_if=lambda g, me, m: m.hp >= m.top,
      across="They deal {2} damage to an unhurt minion.")


def _sleight(g, me, src, t):
    g.take_back(me, t)
    if g.sides[me].hearth:
        g.question(me, "sleight", "Which other card do you take back?", cards=stones(g, me), note=1, into="hand")
    else:
        _feed(g, me)


def _feed(g, me):
    g.question(me, "sleight", "Which card do you burn?", cards=g.sides[me].hand, into="hearth")


def _swapped(g, me, ask, id):
    if ask.note:
        g.take_back(me, id)
        _feed(g, me)
    else:
        g.burn_from_hand(me, id)


spell(R, "sleight", "Quick Hands", 1, "Take two cards back from your hearth, then burn a card.", "kamigawa/ninjas_cunning",
      _sleight, "own:stone", chosen=_swapped,
      across="They take two cards back from their hearth, then they burn a card.")


def _pair(g, me, m, t):
    if t:
        g.hit(t, 2, m.id, me)


minion(R, "twin_knives", "Twin Knives", 3, 3, 3,
       "When played: If you played another card this turn, deal 2 damage to any target.", "kamigawa/cloak_and_dagger",
       target="any:character", target_if=_after, play=_pair,
       across="When played: If they played another card this turn, they deal 2 damage to any target.")

spell(R, "smoke_bomb", "Smoke Bomb", 2, "Return an enemy minion to its owner's hand. Ember: Equip a 1/2 Dagger.",
      "kamigawa/smoke_bomb", lambda g, me, src, t: g.bounce(t), "foe:minion",
      ember=lambda g, me, card, t: g.equip(me, g.make("dagger")),
      across="They return one of your minions to its owner's hand. Ember: They equip a 1/2 Dagger.")

spell(R, "red_cut", "Red Cut", 2, "Deal {2} damage to any target, or {4} if you played another card this turn.",
      "kamigawa/path_of_the_shadow",
      lambda g, me, src, t: g.hit(t, 4 if chained(g, me) else 2, src.id, me, spell=True), "any:character",
      across="They deal {2} damage to any target, or {4} if they played another card this turn.")


def _shadow(g, me, m, t):
    n = 2 * (g.sides[me].played - 1)
    if n:
        g.buff(m, n, n)


minion(R, "lone_shadow", "The Lone Shadow", 3, 2, 2, "When played: +2/+2 for each other card you played this turn.",
       "kamigawa/toshiro_umezawa", play=_shadow,
       across="When played: +2/+2 for each other card they played this turn.")

minion(R, "throat_cutter", "Silent Visitor", 5, 4, 4,
       "When played: If you played another card this turn, destroy an enemy minion.", "kamigawa/throat_slitter",
       target="foe:minion", target_if=_after, play=lambda g, me, m, t: t and g.destroy(t),
       across="When played: If they played another card this turn, they destroy one of your minions.")


def _fan(g, me, src, t):
    for m in g.sides[1 - me].board[:]:
        g.hit(m.id, 1, src.id, me, spell=True)
    g.draw(me)


spell(R, "ring_of_blades", "Ring of Blades", 2, "Deal {1} damage to all enemy minions. Draw a card.", "kamigawa/splice_bushido",
      _fan, ember=None,
      across="They deal {1} damage to all your minions. They draw a card.")


def _cheaper(g, me, m, seat, info):
    if seat == me:
        hand = g.sides[me].hand
        for i, c in enumerate(hand):
            if c.id == info["card"].id:
                hand[i] = c._replace(less=c.less + 2)


minion(R, "night_smuggler", "Night Smuggler", 2, 2, 3, "Cards you take back cost 2 less.", "kamigawa/higure_the_still_wind",
       on={"taken": _cheaper}, worth=1,
       across="Cards they take back cost 2 less.")


def _runner(g, me, m, seat, info):
    if info["minion"] is m and m.hp > 0:
        g.draw(me)


minion(R, "roof_runner", "Roof Runner", 3, 3, 2, "Stealth. After this attacks, draw a card.",
       "kamigawa/ninja_of_the_deep_hours", "Stealth", on={"attacked": _runner}, worth=1.5,
       across="Stealth. After this attacks, they draw a card.")

token(R, "shade", "Shade", 1, 1, 1, "Charge.", "kamigawa/ninjitsu_art_of_duplication", "Charge")
spell(R, "strike_force", "Out of the Dark", 4,
      "Summon a 1/1 Shade with Charge for each card you have taken back from your hearth this match. Ember: Summon a 1/1 Shade with Charge.",
      "kamigawa/ninja_strike_force", lambda g, me, src, t: g.summon(me, "shade", g.sides[me].taken),
      ember=lambda g, me, card, t: g.summon(me, "shade"),
      playable=lambda g, me: no_room(g, me) if g.sides[me].taken else "You have taken no card back yet",
      across="They summon a 1/1 Shade with Charge for each card they have taken back from their hearth this match. Ember: They summon a 1/1 Shade with Charge.")


def _grand(g, me, m, t, left=2):
    g.question(me, "grandmaster", "Take a card back", cards=stones(g, me), note=left, skip="No more", into="hand")


def _granted(g, me, ask, id):
    if id:
        g.take_back(me, id, 3)
        if ask.note > 1:
            _grand(g, me, None, 0, ask.note - 1)


minion(R, "grandmaster", "The Grandmaster", 6, 5, 5, "When played: Take up to two cards back from your hearth. They cost 3 less.",
       "kamigawa/ninja_grandmaster_sasuke", play=_grand, chosen=_granted,
       across="When played: They take up to two cards back from their hearth. These cost 3 less.")
