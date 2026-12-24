"""Warrior: the forge. Melts its own stones into armour and steel."""
from src.cards.hearth.kit import *

W = "Warrior"

hero(W, "Tetsu the Smith", "kamigawa/honor_worn_shaku", "Melt cards you have burned to gain Armor and deal damage: as much as the card costs.",
     across="They melt cards they have burned to gain Armor and deal damage: as much as the card costs.")
power(W, "Plate Up", 2, "Gain 3 Armor. If you melted a stone this turn, burn the top card of your deck.", "kamigawa/stand_together",
      lambda g, me, src, t: (g.armor(me, 3), g.sides[me].melts and g.burn_top(me)),
      across="They gain 3 Armor. If they melted a stone this turn, they burn the top card of their deck.")


def _smelt(g, me, src, t):
    card = g.melt(me, t)
    g.armor(me, card.d.cost)
    g.draw(me, 1)


spell(W, "smelt", "Smelt", 1, "Melt one of your stones. Gain Armor equal to its printed cost and draw a card.",
      "kamigawa/goblin_welder", _smelt, "own:stone",
      across="They melt one of their stones. They gain Armor equal to its printed cost and draw a card.")

spell(W, "finishing_cut", "Finishing Cut", 1, "Destroy an enemy minion that is hurt.", "kamigawa/glistening_katana",
      lambda g, me, src, t: g.destroy(t), "foe:minion", target_if=lambda g, me, m: m.hp < m.top,
      across="They destroy one of your minions that is hurt.")


def _ring(g, me, src, t):
    for seat in (1 - me, me):
        for m in g.sides[seat].board[:]:
            g.hit(m.id, 1, src.id, me, spell=True)


spell(W, "hammer_ring", "Ring of the Hammer", 1, "Deal {1} damage to all minions. Ember: You may deal 1 damage to a minion.",
      "kamigawa/day_of_judgment", _ring, ember=lambda g, me, card, t: t and g.hit(t, 1, card.id, me),
      ember_target="any:minion", ember_may="Hurt nobody", ember_aim="both",
      across="They deal {1} damage to all minions. Ember: They may deal 1 damage to a minion.")

def _rush(g, me, src, t):
    n, g.sides[me].armor = g.sides[me].armor, 0
    g.hit(t, n, src.id, me)


spell(W, "shield_rush", "Shield Rush", 1, "Lose all your Armor. Deal as much damage to any target. Ember: Gain 3 Armor.",
      "kamigawa/sword_and_shield", _rush, "any:character",
      playable=lambda g, me: None if g.sides[me].armor else "You have no Armor",
      ember=lambda g, me, card, t: g.armor(me, 3),
      across="They lose all their Armor. They deal as much damage to any target. Ember: They gain 3 Armor.")

def _stoke(g, me, m, seat, info):
    if seat == me:
        g.sides[me].extra_burns -= 1


minion(W, "forge_maiden", "Forge Maiden", 2, 1, 4, "Whenever you melt a stone, you may burn one more card this turn.",
       "kamigawa/stoneforge_mystic", on={"melted": _stoke}, worth=1.5,
       across="Whenever they melt a stone, they may burn one more card this turn.")

minion(W, "red_mask", "Red Mask", 3, 2, 4, "Whenever a minion is hurt, gain +1 Attack.", "kamigawa/bushido_honor",
       on={"minion_hurt": lambda g, me, m, seat, info: g.buff(m, 1)}, worth=1.5,
       across="Whenever a minion is hurt, this gains +1 Attack.")


def _anvil(g, me, m, t):
    if t:
        card = g.melt(me, t)
        g.buff(m, card.d.cost)
        m.kw |= 2  # Rush


minion(W, "anvil_brute", "Anvil Brute", 4, 2, 6, "When played: You may melt a stone. Gain Rush and Attack equal to its printed cost.",
       "kamigawa/greaves_bearer", target="own:stone", may="Melt nothing", play=_anvil,
       across="When played: They may melt one of their stones. This gains Rush and Attack equal to its printed cost.")


def _pour(g, me, src, t):
    g.question(me, "pour", "Which stone do you melt?", cards=stones(g, me), note=t)


def _poured(g, me, ask, id):
    card = g.melt(me, id)
    g.hit(ask.note, card.d.cost + g.spell_damage(me), id, me)


spell(W, "pour", "Molten Steel", 2, "Melt one of your stones. Deal damage equal to its printed cost to any target.",
      "kamigawa/heroic_sacrifice", _pour, "any:character", chosen=_poured,
      playable=lambda g, me: None if g.sides[me].hearth else "You have no stones",
      across="They melt one of their stones. They deal damage equal to its printed cost to any target.")


def _ember_blade(g, me, card, t):
    g.sides[me].blade[0] += min(9, g.sides[me].melted)


weapon(W, "ember_blade", "Ember Blade", 3, 2, 2, "When played: +1 Attack for each stone you have melted this match.",
       "kamigawa/embercleave", play=_ember_blade,
       across="When played: +1 Attack for each stone they have melted this match.")


def _last(g, me, src, t):
    for seat in (0, 1):
        for m in g.sides[seat].board:
            if m.id != t:
                g.destroy(m.id)


spell(W, "last_one_standing", "Last One Standing", 5, "Choose a minion. Destroy all the others.",
      "kamigawa/hand_of_cruelty", _last, "any:minion", aim="both",
      across="They choose a minion. They destroy all the others.")


def _wall(g, me, src, t):
    g.armor(me, 3 * len(g.sides[1 - me].board))
    g.draw(me)


spell(W, "iron_wall", "Iron Wall", 2, "Gain 3 Armor for each enemy minion. Draw a card.", "kamigawa/negate", _wall,
      across="They gain 3 Armor for each of your minions. They draw a card.")


def _keep(g, me, m, seat, info):
    if seat == me:
        s = g.sides[me]
        card = info["card"]
        if card in s.grave:
            s.grave.remove(card)
            g.give(me, card, seen=True)


minion(W, "forge_master", "Master of the Forge", 5, 4, 5, "Cards you melt go to your hand.",
       "kamigawa/mox_diamond", on={"melted": _keep}, worth=2,
       across="Cards they melt go to their hand.")

minion(W, "wounded_general", "The Wounded General", 8, 4, 9, "Charge. Has +6 Attack while hurt.",
       "kamigawa/final_flourish", "Charge", aura=lambda g, me, self, m: 6 if m is self and m.hp < m.top else 0)
