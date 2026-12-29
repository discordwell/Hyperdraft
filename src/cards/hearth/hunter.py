"""Hunter: the pack. Traps lie face down in the fire while the beasts run."""
from src.cards.hearth.kit import *

H = "Hunter"
BEAST = {"tribe": "Beast"}
_beast = lambda m: m.d.tribe == "Beast"

hero(H, "Inuo the Houndmaster", "kamigawa/ronin_houndmaster", "Burn traps, which go off when the enemy attacks or plays a minion. Attack with beasts every turn.",
     across="They burn traps, which go off when you attack or play a minion. They attack with beasts every turn.")
power(H, "Arrow", 2, "Deal 2 damage to the enemy hero.", "kamigawa/brilliant_halberd",
      lambda g, me, src, t: g.hit(foe_hero(g, me), 2, g.sides[me].power_id, me),
      across="They deal 2 damage to your hero.")

token(H, "hound", "Hound", 1, 1, 1, "Beast. Charge.", "ravnica/watchwolf", "Charge", **BEAST)

trap(H, "snare", "Snare", "Trap: When an enemy minion attacks, it goes back to its owner's hand and costs 2 more.",
     "kamigawa/hana_sash", "attack",
     lambda g, me, seat, info: seat != me and info["minion"] is not None and info["minion"].hp > 0,
     lambda g, me, stone, info: g.bounce(info["id"], -2),
     across="Trap: When one of your minions attacks, it goes back to its owner's hand and costs 2 more.")


def _blast(g, me, stone, info):
    for i in foes(g, me):
        g.hit(i, 2, stone.card.id, me)


trap(H, "powder_keg", "Powder Keg", "Trap: When your hero is attacked, deal 2 damage to all enemies.", "kamigawa/final_smoke",
     "attack", lambda g, me, seat, info: seat != me and info["target"] == own_hero(g, me), _blast,
     across="Trap: When their hero is attacked, they deal 2 damage to your hero and all your minions.")

trap(H, "ambush", "Ambush", "Trap: When one of your minions is attacked, summon two 1/1 Hounds with Charge.",
     "kamigawa/mukotai_ambusher", "attack",
     lambda g, me, seat, info: seat != me and info["target"] != own_hero(g, me) and len(g.sides[me].board) < 6,
     lambda g, me, stone, info: g.summon(me, "hound", 2),
     across="Trap: When one of their minions is attacked, they summon two 1/1 Hounds with Charge.")

trap(H, "jaws", "Jaws", "Trap: When the enemy plays a minion, deal 4 damage to it.", "ravnica/golgari_rotwurm", "played",
     lambda g, me, seat, info: seat != me and info["card"].d.kind == "minion" and g.minion(info["card"].id)[1] is not None,
     lambda g, me, stone, info: g.hit(info["card"].id, 4, stone.card.id, me),
     across="Trap: When you play a minion, they deal 4 damage to it.")

minion(H, "pack_leader", "Old Fox", 2, 2, 2, "Beast. Your other Beasts have +1 Attack.", "kamigawa/eight_and_a_half_tails",
       aura=lambda g, me, self, m: 1 if m is not self and _beast(m) else 0, worth=1, **BEAST,
       across="Beast. Their other Beasts have +1 Attack.")


def _praise(g, me, m, t):
    _, x = g.minion(t)
    if x is not None:
        g.buff(x, 2, 2, 1)  # Taunt


minion(H, "beast_friend", "Beast Friend", 4, 4, 3, "When played: Give one of your Beasts +2/+2 and Taunt.",
       "ravnica/domri_rade", target="own:minion", target_if=lambda g, me, m: _beast(m), play=_praise,
       across="When played: They give one of their Beasts +2/+2 and Taunt.")

spell(H, "aimed_shot", "Aimed Shot", 3, "Deal {3} damage to any target, or {5} if you have a Beast.", "kamigawa/spell_pierce",
      lambda g, me, src, t: g.hit(t, 5 if any(_beast(m) for m in g.sides[me].board) else 3, src.id, me, spell=True),
      "any:character",
      across="They deal {3} damage to any target, or {5} if they have a Beast.")


def _set_again(g, me, m, t):
    if t:
        g.arm(me, t)


minion(H, "trapper", "Patient Trapper", 3, 3, 3, "When played: Set one of your sprung traps again.", "kamigawa/sakura_tribe_scout",
       target="own:stone", target_if=lambda g, me, s: s.card.d.is_trap and not s.down, play=_set_again,
       across="When played: They set one of their sprung traps again.")


def _hidden(g, me, m):
    s = g.sides[me]
    found = [c for c in s.deck if c.d.is_trap]
    if found and len(s.hearth) < 9:
        card = g.pick(found)
        s.deck.remove(card)
        g.burn(me, card, down=True)


minion(H, "beetle_keeper", "Beetle Keeper", 2, 2, 2, "When this dies, a trap from your deck goes face down into your hearth.",
       "ravnica/drudge_beetle", dies=_hidden, worth=2,
       across="When this dies, a trap from their deck goes face down into their hearth.")


def _again(g, me, m, seat, info):
    if info["minion"] is m and m.hp > 0 and not g.is_hero(info["target"]) and g.minion(info["target"])[1] is None:
        m.swings -= 1


minion(H, "red_hunter", "Chain Fang", 5, 5, 5, "Beast. Rush. After this attacks and kills a minion, it may attack again.",
       "ravnica/hellhole_flailer", "Rush", on={"attacked": _again}, worth=1, **BEAST)

minion(H, "blade_rat", "Blade Rat", 3, 4, 2, "Beast. Charge.", "kamigawa/ink_eyes_servant_of_oni", "Charge", **BEAST)

minion(H, "pack_mother", "Mother of the Pack", 6, 6, 5,
       "Beast. When this dies, summon two 1/1 Hounds with Charge. Ember: Summon one.",
       "kamigawa/resounding_roar", dies=lambda g, me, m: g.summon(me, "hound", 2),
       ember=lambda g, me, card, t: g.summon(me, "hound"), worth=2, **BEAST,
       across="Beast. When this dies, they summon two 1/1 Hounds with Charge. Ember: They summon one.")


def _hounds(g, me, src, t):
    g.summon(me, "hound", len(g.sides[1 - me].board))


spell(H, "loose_the_hounds", "Open the Pit", 3, "Summon a 1/1 Hound with Charge for each enemy minion.",
      "ravnica/skarrg_the_rage_pits", _hounds, playable=lambda g, me: no_room(g, me) if g.sides[1 - me].board else "There are no enemy minions",
      across="They summon a 1/1 Hound with Charge for each of your minions.")


def _all_again(g, me, m, t):
    for card in stones(g, me, lambda c: c.d.is_trap):
        g.arm(me, card.id)


minion(H, "old_tracker", "The Old Tracker", 6, 5, 5, "When played: Set all your sprung traps again.", "kamigawa/the_wandering_decree",
       play=_all_again,
       across="When played: They set all their sprung traps again.")

minion(H, "horned_king", "The Horned King", 8, 7, 5, "Beast. Charge.", "ravnica/rakdos_lord_of_riots_ex", "Charge", **BEAST)
