"""Warlock: the pyre. Burns more cards than anyone, and does not mind the smoke."""
from src.cards.hearth.kit import *

W = "Warlock"

hero(W, "Enma the Unburnt", "kamigawa/kitsune_tsuki", "Burn more cards than anyone. Pay in blood, win in fire.")


def _deal(g, me, src, t):
    g.hit(own_hero(g, me), 2, g.sides[me].power_id, me)
    g.settle()
    if not g.over:
        g.draw(me)


power(W, "Dark Bargain", 2, "Take 2 damage. Draw a card.", "kamigawa/sangromancer", _deal)

token(W, "imp", "Imp", 1, 1, 1, "", "ravnica/rakdos_cackler")


def _scorched(n):
    return lambda g, me, m, t: g.hit(own_hero(g, me), n, m.id, me)


minion(W, "fire_imp", "Grinning Goblin", 1, 3, 2, "When played: Take 2 damage. Ember: Summon a 1/1 Imp.",
       "kamigawa/squee_goblin_nabob", play=_scorched(2), ember=lambda g, me, card, t: g.summon(me, "imp"))


def _hungry(g, me, src, t):
    g.question(me, "feed_the_fire", "Which card do you burn?", cards=g.sides[me].hand, note=t, into="hearth")


def _fed(g, me, ask, id):
    card = g.burn_from_hand(me, id)
    g.hit(ask.note, card.d.cost + g.spell_damage(me), id, me)
    g.hit(own_hero(g, me), card.d.cost, id, me)


spell(W, "feed_the_fire", "Feed the Fire", 1,
      "Burn a card. Deal damage equal to its printed cost to a minion and to your own hero.",
      "kamigawa/honden_of_cleansing_fire", _hungry, "any:minion", chosen=_fed, playable=lambda g, me: None if len(g.sides[me].hand) > 1 else "You have no other card")


def _rite(g, me, src, t):
    drawn = {c.id for c in g.draw(me, 2)}
    g.question(me, "blood_rite", "Which of them do you burn?", cards=[c for c in g.sides[me].hand if c.id in drawn], into="hearth")


spell(W, "blood_rite", "Midnight Rite", 2, "Draw 2 cards. Burn one of them and take damage equal to its printed cost.", "kamigawa/dark_ritual", _rite,
      chosen=lambda g, me, ask, id: g.hit(own_hero(g, me), g.burn_from_hand(me, id).d.cost, id, me))

minion(W, "ash_fiend", "Ash Fiend", 3, 2, 3, "After you burn a card, gain +1/+1.", "kamigawa/swamp_choking_mire",
       on={"burned": lambda g, me, m, seat, info: seat == me and g.buff(m, 1, 1)}, worth=2)


def _hell(g, me, src, t):
    for s in g.sides[1 - me].hearth[:]:
        if s.down:
            g.melt(1 - me, s.card.id)
    for seat in (1 - me, me):
        for m in g.sides[seat].board[:]:
            g.hit(m.id, 3, src.id, me, spell=True)
    for seat in (1 - me, me):
        g.hit(g.sides[seat].hero_id, 3, src.id, me, spell=True)


spell(W, "all_burns", "Everything Burns", 4, "Deal {3} damage to everyone. Melt the enemy's face-down stones.", "ravnica/rix_maadi_dungeon_palace", _hell)

minion(W, "pit_lord", "Pit Lord", 4, 6, 6, "Taunt. When played: Take 4 damage.", "kamigawa/hidetsugu_devouring_chaos", "Taunt",
       play=_scorched(4))


def _drain(g, me, src, t):
    g.hit(t, 3, src.id, me, spell=True, lifesteal=True)


spell(W, "heart_drinker", "Drink the Heart", 3, "Deal {3} damage to any target. Restore as much Health to your hero.",
      "ravnica/bloodletter_of_aclazotz", _drain, "any:character")


def _hoof(g, me, m, seat, info):
    if info["minion"] is m and m.hp > 0:
        g.question(me, "burning_mare", "Which card do you burn?", cards=g.sides[me].hand, into="hearth")


minion(W, "burning_mare", "Burning Mare", 5, 5, 5, "Charge. After this attacks, burn a card.", "ravnica/carnival_hellsteed",
       "Charge", on={"attacked": _hoof}, chosen=lambda g, me, ask, id: g.burn_from_hand(me, id), worth=1.5)


def _pyre(g, me, m, seat, info):
    if seat == me:
        g.burn_top(me)
        g.hit(own_hero(g, me), 1, m.id, me)


minion(W, "pyre_tender", "Pyre Tender", 3, 1, 5, "At the end of your turn, burn the top card of your deck and take 1 damage.",
       "kamigawa/phyrexian_arena", on={"end": _pyre}, worth=1.5)


def _last_fire(g, me, src, t):
    n = 0
    for card in stones(g, me):
        g.melt(me, card.id)
        n += 1
    g.hit(foe_hero(g, me), 2 * n, src.id, me, spell=True)


spell(W, "last_fire", "The Last Fire", 8, "Melt your whole hearth. Deal 2 damage to the enemy hero for each stone.",
      "kamigawa/honden_of_infinite_rage", _last_fire)


def _gate(g, me, m, t, left=3):
    if len(g.sides[me].board) < 6:
        g.question(me, "demon_gate", "Who steps out of the fire?", cards=stones(g, me, lambda c: c.d.kind == "minion"),
                   note=left, skip="No more", into="table")


def _stepped(g, me, ask, id):
    if id:
        g.awaken(me, id)
        if ask.note > 1:
            _gate(g, me, None, 0, ask.note - 1)


minion(W, "demon_gate", "Lord Under the Fire", 9, 6, 6, "When played: Up to three minions step out of your hearth into play.",
       "kamigawa/hidetsugu_abyssal_lord", play=_gate, chosen=_stepped)
