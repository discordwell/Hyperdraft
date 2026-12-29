"""Shaman: storm and spirits. Spends tomorrow's mana today."""
from src.cards.hearth.kit import *

S = "Shaman"

hero(S, "Raiko Stormcaller", "kamigawa/awakening_hour", "Your cards do a lot for little mana, but many leave you less mana next turn. Wins early.",
     across="Their cards do a lot for little mana, but many leave them less mana next turn. They win early.")
token(S, "flame_spirit", "Flame Spirit", 1, 1, 1, "", "ravnica/tibalt_rakish_instigator")
token(S, "stone_spirit", "Stone Spirit", 1, 0, 2, "Taunt.", "ravnica/soulsworn_spirit", "Taunt")
token(S, "rain_spirit", "Rain Spirit", 1, 0, 2, "At the end of your turn, restore 1 Health to your minions.",
      "kamigawa/tideshepherd_koi_spirit",
      on={"end": lambda g, me, m, seat, info: seat == me and [g.heal(x.id, 1, me) for x in g.sides[me].board[:]]},
      across="At the end of their turn, they restore 1 Health to their minions.")
token(S, "storm_spirit", "Storm Spirit", 1, 0, 2, "Your spells deal 1 more damage.", "kamigawa/hinder", spell_damage=1,
      across="Their spells deal 1 more damage.")
SPIRITS = ("flame_spirit", "stone_spirit", "rain_spirit", "storm_spirit")


def _calls(text, key):
    return Option(text, lambda g, me, src, t: (g.summon(me, key), g.dim_next(me, 1)), calls=key)


power(S, "Call a Spirit", 0, "Dim 1. Choose a spirit to summon: 1/1; 0/2 with Taunt; 0/2 that heals your minions; or 0/2 that makes your spells stronger.",
      "kamigawa/spirit_bond",
      options=(_calls("Flame Spirit: 1/1", "flame_spirit"), _calls("Stone Spirit: 0/2, Taunt", "stone_spirit"),
               _calls("Rain Spirit: 0/2, heals your minions 1 a turn", "rain_spirit"),
               _calls("Storm Spirit: 0/2, your spells deal 1 more", "storm_spirit")),
      playable=lambda g, me: None if len(g.sides[me].board) < 6 else "Your side is full",
      across="They Dim 1 of their stones. They choose a spirit to summon: 1/1; 0/2 with Taunt; 0/2 that heals their minions; or 0/2 that makes their spells stronger.")


def _bolt(g, me, src, t):
    g.hit(t, 3, src.id, me, spell=True)
    g.dim_next(me, 1)


spell(S, "thunder_bolt", "Thunderbolt", 1, "Deal {3} damage to any target. Dim 1. Ember: The same.",
      "ravnica/ral_storm_conduit", _bolt, "any:character", ember=_bolt, ember_target="any:character",
      across="They deal {3} damage to any target. They Dim 1 of their stones. Ember: The same.")


def _storm(g, me, src, t):
    for m in g.sides[1 - me].board[:]:
        g.hit(m.id, 3, src.id, me, spell=True)
    g.dim_next(me, 2)


spell(S, "black_storm", "Black Storm", 3, "Deal {3} damage to all enemy minions. Dim 2.", "kamigawa/doom_blade", _storm,
      across="They deal {3} damage to all your minions. They Dim 2 of their stones.")

token(S, "fox_spirit", "Fox Spirit", 2, 2, 3, "Taunt.", "kamigawa/spirit_hatch_trill", "Taunt")


def _foxes(g, me, src, t):
    g.summon(me, "fox_spirit", 2)
    g.dim_next(me, 1)


spell(S, "fox_spirits", "Fox Spirits", 3, "Summon two 2/3 Fox Spirits with Taunt. Dim 1.",
      "kamigawa/kitsune_diviner", _foxes, playable=no_room,
      across="They summon two 2/3 Fox Spirits with Taunt. They Dim 1 of their stones.")

token(S, "frog", "Frog", 0, 0, 1, "Taunt.", "ravnica/plaxcaster_frogling", "Taunt")


def _frog(g, me, src, t):
    _, m = g.minion(t)
    if m is not None:
        m.key, m.atk, m.hp, m.top, m.kw, m.temp, m.extra, m.from_deck = "frog", 0, 1, 1, CARDS["frog"].kw, 0, (), False
        g.note("copy", id=m.id, of=0)


spell(S, "frog_song", "Frog Song", 3, "Turn a minion into a 0/1 Frog with Taunt.", "ravnica/coiling_oracle", _frog,
      "any:minion",
      across="They turn a minion into a 0/1 Frog with Taunt.")


def _tomorrow(g, me, src, t):
    s = g.sides[me]
    s.mana += len(s.hearth)
    g.dim_next(me, max(0, len(s.hearth) - s.dim))


spell(S, "five_stars", "Five Stars", 2, "Your stones give their mana a second time. Dim them all.",
      "kamigawa/charge_of_the_five_stars", _tomorrow,
      across="Their stones give their mana a second time. They Dim them all.")

minion(S, "wind_drummer", "Wind Singer", 2, 1, 3, "Your other minions have +1 Attack.", "kamigawa/honden_of_seeing_winds",
       aura=lambda g, me, self, m: 1 if m is not self else 0, worth=1.5,
       across="Their other minions have +1 Attack.")

minion(S, "tide_walker", "Tide Walker", 3, 3, 3, "Whenever you Dim stones, gain +1/+1 for each.", "kamigawa/vapor_snag",
       on={"dimmed": lambda g, me, m, seat, info: seat == me and g.buff(m, info["n"], info["n"])}, worth=1.5,
       across="Whenever they Dim stones, this gains +1/+1 for each.")


def _clear(g, me, src, t):
    g.brighten(me)
    g.draw(me)


spell(S, "clear_sky", "Clear Sky", 1, "Your dimmed stones shine again, today's and tomorrow's. Draw a card.",
      "kamigawa/mirror_stone_of_five_suns", _clear,
      across="Their dimmed stones shine again, today's and tomorrow's. They draw a card.")

minion(S, "stone_elder", "Stone Elder", 4, 6, 6, "Taunt. When played: Dim 2.", "kamigawa/coiled_tomb", "Taunt",
       play=lambda g, me, m, t: g.dim_next(me, 2),
       across="Taunt. When played: They Dim 2 of their stones.")


def _four(g, me, src, t):
    for key in SPIRITS:
        g.summon(me, key)


spell(S, "four_winds", "Four Winds", 3, "Summon all four spirits. Dim 1. Ember: Summon a 0/2 Stone Spirit with Taunt.",
      "kamigawa/soulshift_brand", lambda g, me, src, t: (_four(g, me, src, t), g.dim_next(me, 1)),
      ember=lambda g, me, card, t: g.summon(me, "stone_spirit"), playable=no_room,
      across="They summon all four spirits. They Dim 1 of their stones. Ember: They summon a 0/2 Stone Spirit with Taunt.")

minion(S, "sun_shaman", "Eye of the Storm", 4, 3, 5, "Your stones cannot be Dimmed. Glow: One stone fewer is Dimmed each time.",
       "kamigawa/lightning_bolt", on={"bright": True}, glow={"calm": 1}, play=lambda g, me, m, t: g.brighten(me), worth=2,
       across="Their stones cannot be Dimmed. Glow: One stone fewer is Dimmed each time.")

minion(S, "tide_dragon", "Tide Dragon", 8, 4, 6, "Charge. Windfury. Shield. Costs 1 less for each stone Dimmed for next turn.",
       "kamigawa/keiga_the_tide_star", "Charge Windfury Shield", price=lambda g, me, card: g.sides[me].dim,
       across="Charge. Windfury. Shield. Costs 1 less for each of their stones Dimmed for next turn.")
