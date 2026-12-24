"""Druid: the old forest. More stones than anyone, sooner, and then things nobody should be able to pay for."""
from src.cards.hearth.kit import *

D = "Druid"

hero(D, "Old Mossbeard", "kamigawa/boseiju_who_shelters_all", "Burn cards from the top of your deck too. You soon have the most mana, for the biggest minions.",
     across="They burn cards from the top of their deck too. They soon have the most mana, for the biggest minions.")


def _claw(g, me, src, t):
    g.sides[me].hero_atk += 1
    g.burn_top(me)


power(D, "Bark and Claw", 3, "Your hero has +1 Attack this turn. Burn the top card of your deck.", "kamigawa/forest_whispering_glade", _claw,
      across="Their hero has +1 Attack this turn. They burn the top card of their deck.")



def _sapling(g, me, src, t):
    if (card := g.burn_top(me)) is not None:
        g.ripen(me, 3, card.id)


spell(D, "sapling_rite", "Sapling Rite", 2, "Burn the top card of your deck. It costs 3 less.", "kamigawa/llanowar_elves", _sapling,
      playable=lambda g, me: None if len(g.sides[me].hearth) < 9 else "Your hearth is full",
      across="They burn the top card of their deck. It costs 3 less.")


def _rain(g, me, src, t):
    g.ripen(me, 2)
    g.draw(me)


spell(D, "spring_rain", "Spring Rain", 1, "The cards in your hearth cost 2 less. Draw a card.", "kamigawa/petals_of_insight", _rain,
      across="The cards in their hearth cost 2 less. They draw a card.")


def _thorn(g, me, src, t):
    g.hit(t, 3, src.id, me, spell=True)


def _seed(g, me, src, t):
    g.hit(t, 1, src.id, me, spell=True)
    g.draw(me)


spell(D, "thorn_or_seed", "Thorn or Seed", 2, "Choose one: Deal {3} damage to a minion; or deal {1} damage to a minion and draw a card.",
      "kamigawa/honden_of_lifes_web",
      options=(Option("Deal {3} damage to a minion", _thorn, "any:minion"),
               Option("Deal {1} damage to a minion and draw a card", _seed, "any:minion")),
      across="They choose one: Deal {3} damage to a minion; or deal {1} damage to a minion and draw a card.")


def _swing(g, me, src, t):
    g.hit(t, 4, src.id, me, spell=True)
    for i in foes(g, me):
        if i != t:
            g.hit(i, 1, src.id, me, spell=True)


spell(D, "wild_swing", "Wild Swing", 4, "Deal {4} damage to an enemy and {1} damage to all other enemies.",
      "ravnica/borborygmos_ex", _swing, "foe:character",
      across="They deal {4} damage to your hero or one of your minions and {1} damage to all the others.")


def _shape(kw, hp):
    def do(g, me, m, t):
        g.buff(m, 0, hp, kw)
    return do


minion(D, "shape_walker", "Shape Walker", 5, 4, 4, "Choose one: Charge; or +3 Health and Taunt.", "ravnica/ghor_clan_rampager",
       options=(Option("4/4 with Charge", _shape(4, 0)), Option("4/7 with Taunt", _shape(1, 3))),
       across="They choose one: Charge; or +3 Health and Taunt.")

minion(D, "grandfather_tree", "Grandfather Tree", 7, 5, 6, "Choose one: Draw 3 cards; or restore 8 Health to your hero.",
       "ravnica/vitu_ghazi_the_city_tree",
       options=(Option("Draw 3 cards", lambda g, me, m, t: g.draw(me, 3)),
                Option("Restore 8 Health to your hero", lambda g, me, m, t: g.heal(own_hero(g, me), 8, me))),
       across="They choose one: Draw 3 cards; or restore 8 Health to their hero.")

minion(D, "petal_beast", "Petal Beast", 5, 0, 0, "Its Attack and Health are the number of stones in your hearth.",
       "kamigawa/petalmane_baku", size=lambda g, me: (len(g.sides[me].hearth), max(1, len(g.sides[me].hearth))),
       across="Its Attack and Health are the number of stones in their hearth.")


def _kirin(less):
    return lambda g, me, src, card: less if card.d.cost >= 7 else 0


minion(D, "forest_kirin", "Forest Kirin", 4, 3, 4, "Your cards that cost 7 or more cost 4 less. Glow: They cost 2 less.",
       "kamigawa/kirin_of_the_first_wind", on={"price": _kirin(4)}, glow={"price": _kirin(2)}, worth=1,
       across="Their cards that cost 7 or more cost 4 less. Glow: These cost 2 less.")


def _awaken(g, me, src, t):
    m = g.awaken(me, t)
    if m is not None:
        g.buff(m, 0, 0, 2)  # Rush


spell(D, "awaken", "Awaken", 5, "A minion steps out of your hearth into play, with Rush.", "kamigawa/sage_of_mountain_path",
      _awaken, "own:stone", target_if=lambda g, me, s: s.card.d.kind == "minion",
      playable=lambda g, me: "Your side is full" if len(g.sides[me].board) >= 6 else None,
      across="A minion steps out of their hearth into play, with Rush.")

token(D, "treant", "Treant", 2, 2, 2, "Rush.", "ravnica/wood_elves", "Rush")
spell(D, "the_woods_walk", "The Woods Walk", 5, "Summon three 2/2 Treants with Rush. Ember: Summon one.",
      "ravnica/korozda_the_tangle", lambda g, me, src, t: g.summon(me, "treant", 3),
      ember=lambda g, me, card, t: g.summon(me, "treant"),
      across="They summon three 2/2 Treants with Rush. Ember: They summon one.")


def _split(g, me, m, t):
    for _ in range(len(g.sides[me].hearth)):
        if g.over:
            return
        at = foes(g, me)
        g.hit(g.pick(at), 1, m.id, me)
        g.settle()


minion(D, "green_star", "The Green Star", 10, 8, 8,
       "When played: Deal damage equal to the stones in your hearth, split at random among all enemies.",
       "kamigawa/jugan_the_rising_star", play=_split,
       across="When played: They deal damage equal to the stones in their hearth, split at random among your hero and all your minions.")
