"""Priest: the masked temple. Plays the enemy's cards out of the enemy's fire, and turns healing into harm."""
from src.cards.hearth.kit import *

P = "Priest"

hero(P, "Mother Hikari", "kamigawa/kami_of_hopeful_strength", "Copy or steal the cards they burn, and heal every turn. The minion Mercy Turned makes your healing hurt them.",
     across="They copy or steal the cards you burn, and heal every turn. The minion Mercy Turned makes their healing hurt you.")
power(P, "Mercy", 2, "Restore 2 Health to anyone.", "kamigawa/iname_life_aspect",
      lambda g, me, src, t: g.heal(t, 2, me), "any:character", aim="own",
      across="They restore 2 Health to anyone.")

_up = lambda g, me, s: not s.down

minion(P, "ash_reader", "Ash Reader", 2, 2, 3, "When played: Copy a card from the enemy's hearth into your hand.",
       "kamigawa/kami_of_ancient_law", target="foe:stone", target_if=_up,
       play=lambda g, me, m, t: t and g.give(me, g.make(next(s for s in g.sides[1 - me].hearth if s.card.id == t).card.key), True),
       across="When played: They copy a card from your hearth into their hand.")

spell(P, "soul_theft", "Steal the Fire", 5,
      "Take a stone from the enemy's hearth into yours. Costs 1 less for each stone they have more than you.",
      "kamigawa/honden_of_nights_reach", lambda g, me, src, t: g.steal_stone(me, t), "foe:stone",
      price=lambda g, me, card: max(0, len(g.sides[1 - me].hearth) - len(g.sides[me].hearth)),
      across="They take a stone from your hearth into theirs. Costs 1 less for each stone you have more than them.")

spell(P, "last_rites", "Last Rites", 4, "Destroy a minion. Ember: You may deal 2 damage to a minion.",
      "kamigawa/iname_death_aspect", lambda g, me, src, t: g.destroy(t), "any:minion",
      ember=lambda g, me, card, t: t and g.hit(t, 2, card.id, me), ember_target="any:minion", ember_may="Hurt nobody",
      across="They destroy a minion. Ember: They may deal 2 damage to a minion.")


def _smite(g, me, src, t):
    g.hit(t, 3, src.id, me, spell=True)
    g.heal(own_hero(g, me), 3, me)


spell(P, "burning_prayer", "Burning Prayer", 2, "Deal {3} damage to a minion. Restore 3 Health to your hero.",
      "kamigawa/kami_of_false_hope", _smite, "any:minion",
      across="They deal {3} damage to a minion. They restore 3 Health to their hero.")


def _bell(g, me, m, seat, info):
    if not g.is_hero(info["id"]):
        g.draw(me)


minion(P, "bell_ringer", "Bell Ringer", 1, 1, 3, "Whenever a minion is healed, draw a card.", "kamigawa/soulless_ringing",
       on={"healed": _bell}, worth=2,
       across="Whenever a minion is healed, they draw a card.")


def _light(g, me, src, t):
    for i in foes(g, me):
        g.hit(i, 2, src.id, me, spell=True)
    for m in g.sides[me].board[:]:
        g.heal(m.id, 2, me)
    g.heal(own_hero(g, me), 2, me)


spell(P, "open_heart", "Open Heart", 6,
      "Deal {2} damage to all enemies. Restore 2 Health to all your characters. Costs 1 less for each enemy minion.",
      "kamigawa/heart_of_light", _light, price=lambda g, me, card: len(g.sides[1 - me].board),
      across="They deal {2} damage to your hero and all your minions. They restore 2 Health to all their characters. Costs 1 less for each of your minions.")


def _turned(g, me, m, seat, info):
    if info["by"] == me:
        g.hit(foe_hero(g, me), info["n"], m.id, me)


minion(P, "mercy_turned", "Mercy Turned", 4, 3, 5, "Whenever you restore Health, deal as much damage to the enemy hero.",
       "kamigawa/yukora_the_prisoner", on={"healed": _turned}, worth=2,
       across="Whenever they restore Health, they deal as much damage to your hero.")


def _dead(g):
    keys = []
    for s in g.sides:
        for c in s.grave:
            if c.d.kind == "minion" and c.key not in [k.key for k in keys]:
                keys.append(c)
    return sorted(keys, key=lambda c: (-c.d.cost, c.d.name))


spell(P, "call_back", "Call Them Back", 5, "Choose a minion that lies in either graveyard. Summon a copy of it.",
      "kamigawa/shroud_of_the_eternal",
      lambda g, me, src, t: g.question(me, "call_back", "Who comes back?", cards=_dead(g)),
      chosen=lambda g, me, ask, id: g.summon(me, next(c for c in ask.cards if c.id == id).key),
      playable=lambda g, me: "Nobody has died" if not _dead(g) else "Your side is full" if len(g.sides[me].board) >= 6 else None,
      across="They choose a minion that lies in either graveyard. They summon a copy of it.")

spell(P, "whisper", "The Whisper", 8, "Take an enemy minion over for good.", "kamigawa/demonic_tutor",
      lambda g, me, src, t: g.seize(me, t), "foe:minion",
      playable=lambda g, me: "Your side is full" if len(g.sides[me].board) >= 6 else None,
      across="They take one of your minions over for good.")


def _bless(g, me, src, t):
    _, m = g.minion(t)
    g.buff(m, 0, 2)
    g.draw(me)


spell(P, "paper_ward", "Paper Ward", 1, "Give a minion +2 Health. Draw a card. Ember: Restore 3 Health to your hero.",
      "kamigawa/sealing_tag", _bless, "any:minion", ember=lambda g, me, card, t: g.heal(own_hero(g, me), 3, me), aim="own",
      across="They give a minion +2 Health. They draw a card. Ember: They restore 3 Health to their hero.")

minion(P, "ash_speaker", "Speaker for the Ashes", 7, 5, 5,
       "When played: Choose a minion in the enemy's hearth. Summon a copy of it.", "kamigawa/ascendant_spirit",
       target="foe:stone", target_if=lambda g, me, s: not s.down and s.card.d.kind == "minion",
       play=lambda g, me, m, t: t and g.summon(me, next(s for s in g.sides[1 - me].hearth if s.card.id == t).card.key),
       across="When played: They choose a minion in your hearth. They summon a copy of it.")

minion(P, "morning_star", "Morning Star", 9, 7, 9, "Taunt. Lifesteal.", "kamigawa/yosei_the_morning_star", "Taunt Lifesteal")
