"""Cards any class may play."""
from src.cards.hearth.kit import *

N = "Neutral"

minion(N, "lantern_goblin", "Lantern Goblin", 2, 2, 2, "Ember: Draw a card.", "kamigawa/village_guide_spirit",
       ember=lambda g, me, card, t: g.draw(me),
       across="Ember: They draw a card.")

minion(N, "coal_thrower", "Coal Thrower", 1, 2, 1, "Ember: Deal 1 damage to any target.", "kamigawa/akki_coalflinger",
       ember=lambda g, me, card, t: g.hit(t, 1, card.id, me), ember_target="any:character",
       across="Ember: They deal 1 damage to any target.")

minion(N, "temple_guardian", "Temple Guardian", 4, 2, 7, "Taunt. Ember: Gain 3 Armor.", "ravnica/doorkeeper", "Taunt",
       ember=lambda g, me, card, t: g.armor(me, 3),
       across="Taunt. Ember: They gain 3 Armor.")

minion(N, "stone_breaker", "Stone Breaker", 4, 4, 3, "When played: Melt a stone in the enemy's hearth.",
       "kamigawa/bushido_drill", target="foe:stone", play=lambda g, me, m, t: g.melt(1 - me, t, me), worth=1.5,
       across="When played: They melt a stone in your hearth.")


def _glean(g, me, m, t):
    if t:
        g.take_back(me, t)
        g.question(me, "ash_gleaner", "Which card do you burn for it?", cards=g.sides[me].hand, into="hearth")


minion(N, "ash_gleaner", "Ash Gleaner", 4, 3, 4, "When played: You may take a card back from your hearth. If you do, burn a card.",
       "kamigawa/solemn_wayfarer", target="own:stone", may="Take nothing", play=_glean,
       chosen=lambda g, me, ask, id: g.burn_from_hand(me, id),
       across="When played: They may take a card back from their hearth. If they do, they burn a card.")


minion(N, "ashborn_falconer", "Ashborn Falconer", 3, 3, 2, "When this dies, it becomes a stone in your hearth.",
       "kamigawa/birds_of_paradise", dies=to_ashes, worth=2,
       across="When this dies, it becomes a stone in their hearth.")

minion(N, "silver_lancer", "Silver Lancer", 3, 3, 1, "Rush. Shield.", "kamigawa/storm_of_saito", "Rush Shield")

minion(N, "wandering_healer", "Wandering Healer", 3, 3, 3,
       "When played: Restore 4 Health to anyone. Ember: Restore 3 Health to your hero.", "ravnica/centaur_healer",
       target="any:character", play=lambda g, me, m, t: g.heal(t, 4, me),
       ember=lambda g, me, card, t: g.heal(own_hero(g, me), 3, me), aim="own",
       across="When played: They restore 4 Health to anyone. Ember: They restore 3 Health to their hero.")

minion(N, "smoke_drinker", "Smoke Drinker", 2, 1, 3, "After either player burns a card, gain +1 Attack.",
       "kamigawa/devouring_greed", on={"burned": lambda g, me, m, seat, info: g.buff(m, 1)}, worth=1.5,
       across="After either player burns a card, this gains +1 Attack.")


minion(N, "hearth_keeper", "Hearth Keeper", 4, 3, 5, "You may burn a second card each turn.", "kamigawa/karma",
       on={"burns": 1}, worth=1,
       across="They may burn a second card each turn.")

minion(N, "cellar_scorpion", "Cellar Scorpion", 3, 1, 3, "Rush. Poison.", "ravnica/sluiceway_scorpion", "Rush Poison")

minion(N, "spirit_steed", "Spirit Steed", 5, 5, 2, "Charge. Ember: Your minions have +1 Attack this turn.",
       "kamigawa/daimyos_spirit_steed", "Charge",
       ember=lambda g, me, card, t: [setattr(m, "temp", m.temp + 1) for m in g.sides[me].board],
       across="Charge. Ember: Their minions have +1 Attack this turn.")


def _mirror(g, me, m, t):
    _, other = g.minion(t)
    if other is not None:
        m.key, m.atk, m.hp, m.top, m.kw, m.extra = other.key, other.atk, other.hp, other.top, other.kw, other.extra
        g.note("copy", id=m.id, of=t)


minion(N, "mirror_maiden", "Mirror Maiden", 5, 3, 3, "When played: It may become a copy of another minion as it stands there.",
       "kamigawa/mirror_realm", target="any:minion", may="Copy nobody", play=_mirror, aim="both")

minion(N, "ember_mountain", "Ember Mountain", 11, 8, 8, "Costs 1 less for each stone in your hearth.",
       "kamigawa/mountain_smoldering_crag", price=lambda g, me, card: len(g.sides[me].hearth),
       across="Costs 1 less for each stone in their hearth.")


def _blaze(g, me, m, t):
    for seat in (1 - me, me):
        for other in g.sides[seat].board[:]:
            if other.id != m.id:
                g.hit(other.id, 3, m.id, me)


minion(N, "red_sky_dragon", "Red Sky Dragon", 8, 7, 7,
       "When played: Deal 3 damage to all other minions. Ember: Deal 2 damage to any target.",
       "ravnica/skarrgan_hellkite", play=_blaze, ember=lambda g, me, card, t: g.hit(t, 2, card.id, me),
       ember_target="any:character",
       across="When played: They deal 3 damage to all other minions. Ember: They deal 2 damage to any target.")

minion(N, "old_river", "The Old River", 10, 9, 9, "Taunt. Gets 2 cheaper with each turn in your hearth, not 1.",
       "kamigawa/o_kagachi_vengeful_kami", "Taunt", mellow=2,
       across="Taunt. Gets 2 cheaper with each turn in their hearth, not 1.")
