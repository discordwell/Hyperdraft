"""Armed Dragon LV5 and LV7 and Tribe-Infecting Virus: the player picks the card a cost discards.

Each card says, in ``card_def.ygo_activation``, which picks its activation takes and why one is
refused; its effect reads the picks the activation carries. Each test sends the move the way
every seat's move goes (``_execute_action``) unless it says otherwise.
"""
from __future__ import annotations

import pytest

from ygo_card_rig import _game, _place, act
from src.cards.yugioh.ygo_classic import CELTIC_GUARDIAN, DARK_MAGICIAN, FERAL_IMP
from src.cards.yugioh.ygo_optimized import ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, TRIBE_INFECTING_VIRUS
from src.cards.yugioh.ygo_starter import (
    ALEXANDRITE_DRAGON, BATTLE_OX, DARK_HOLE, LUSTER_DRAGON, MYSTICAL_ELF,
)
from src.engine.types import Event, EventType, ZoneType


def test_armed_dragon_lv5_discards_the_picked_monster():
    """Armed Dragon LV5: "Discard 1 monster; destroy 1 face-up monster your opponent controls
    with ATK <= discarded monster's ATK." The picked monster (the second in the hand) is the
    one discarded, and the strongest monster it reaches is destroyed."""
    g, a, b = _game()
    dragon = _place(g, a.id, ARMED_DRAGON_LV5, ZoneType.MONSTER_ZONE)
    celtic = _place(g, a.id, CELTIC_GUARDIAN, ZoneType.HAND)   # 1400, first in the hand
    ox = _place(g, a.id, BATTLE_OX, ZoneType.HAND)             # 1700, the pick
    imp = _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)    # 1300
    their_ox = _place(g, b.id, BATTLE_OX, ZoneType.MONSTER_ZONE)  # 1700
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)  # 1900

    events, reason = act(g, a.id, "activate_monster_effect", dragon, [ox.id])

    assert events and reason is None
    assert (ox.zone, celtic.zone) == (ZoneType.GRAVEYARD, ZoneType.HAND)
    assert their_ox.zone == ZoneType.GRAVEYARD
    assert (imp.zone, luster.zone) == (ZoneType.MONSTER_ZONE, ZoneType.MONSTER_ZONE)


def test_armed_dragon_lv7_destroys_every_opposing_monster_the_picked_discard_reaches():
    """Armed Dragon LV7: "Discard 1 monster; destroy all face-up monsters your opponent controls
    with ATK <= discarded monster's ATK." The picked monster is discarded, and only the
    opponent's monsters are destroyed."""
    g, a, b = _game()
    dragon = _place(g, a.id, ARMED_DRAGON_LV7, ZoneType.MONSTER_ZONE)
    celtic = _place(g, a.id, CELTIC_GUARDIAN, ZoneType.HAND)
    ox = _place(g, a.id, BATTLE_OX, ZoneType.HAND)
    own_elf = _place(g, a.id, MYSTICAL_ELF, ZoneType.MONSTER_ZONE)  # 800, A's own: stays
    imp = _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)
    their_ox = _place(g, b.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)

    events, reason = act(g, a.id, "activate_monster_effect", dragon, [ox.id])

    assert events and reason is None
    assert (ox.zone, celtic.zone) == (ZoneType.GRAVEYARD, ZoneType.HAND)
    assert (imp.zone, their_ox.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD)
    assert (luster.zone, own_elf.zone, dragon.zone) == (ZoneType.MONSTER_ZONE,) * 3


def test_tribe_infecting_virus_discards_the_picked_card():
    """Tribe-Infecting Virus: "Discard 1 card, declare a Type: Destroy all face-up monsters of
    that Type." The picked card (the third in the hand) is discarded, and the declared Type,
    Dragon, is destroyed on both sides."""
    g, a, b = _game()
    virus = _place(g, a.id, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
    hand = [_place(g, a.id, card, ZoneType.HAND) for card in (DARK_HOLE, BATTLE_OX, MYSTICAL_ELF)]
    their_dragon = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    own_dragon = _place(g, a.id, ALEXANDRITE_DRAGON, ZoneType.MONSTER_ZONE)
    magician = _place(g, b.id, DARK_MAGICIAN, ZoneType.MONSTER_ZONE, position="face_up_def")
    magician2 = _place(g, b.id, DARK_MAGICIAN, ZoneType.MONSTER_ZONE, position="face_down_def")

    events, reason = act(g, a.id, "activate_monster_effect", virus, [hand[2].id])

    assert events and reason is None
    assert [c.zone for c in hand] == [ZoneType.HAND, ZoneType.HAND, ZoneType.GRAVEYARD]
    # One face-up Dragon against one face-up Spellcaster: the tie goes to the Type first by name.
    assert (their_dragon.zone, own_dragon.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD)
    assert (magician.zone, magician2.zone) == (ZoneType.MONSTER_ZONE, ZoneType.MONSTER_ZONE)


@pytest.mark.parametrize("card, hand_defs", [
    (ARMED_DRAGON_LV5, (BATTLE_OX, CELTIC_GUARDIAN)),
    (ARMED_DRAGON_LV7, (BATTLE_OX, CELTIC_GUARDIAN)),
    (TRIBE_INFECTING_VIRUS, (BATTLE_OX, DARK_HOLE)),
], ids=["lv5", "lv7", "virus"])
def test_with_no_pick_the_first_card_pays_when_it_is_also_first_by_name(card, hand_defs):
    """With no pick sent (the legacy bot sends none) and the first card of the hand also the
    first by name, that card pays, as it did before the player picked (a guard)."""
    g, a, b = _game()
    monster = _place(g, a.id, card, ZoneType.MONSTER_ZONE)
    hand = [_place(g, a.id, d, ZoneType.HAND) for d in hand_defs]
    _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)

    events, reason = act(g, a.id, "activate_monster_effect", monster)

    assert events and reason is None
    assert [c.zone for c in hand] == [ZoneType.GRAVEYARD, ZoneType.HAND]


@pytest.mark.parametrize("card", [ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, TRIBE_INFECTING_VIRUS],
                         ids=["lv5", "lv7", "virus"])
def test_with_no_pick_the_first_option_pays(card):
    """With no pick sent, the card pays with its first option, the first card of its kind by
    name (Battle Ox), not the first in the hand (Celtic Guardian)."""
    g, a, b = _game()
    monster = _place(g, a.id, card, ZoneType.MONSTER_ZONE)
    celtic = _place(g, a.id, CELTIC_GUARDIAN, ZoneType.HAND)
    ox = _place(g, a.id, BATTLE_OX, ZoneType.HAND)
    _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)

    assert card.ygo_activation.options(g.state, a.id, monster)[0] == [ox.id]
    events, reason = act(g, a.id, "activate_monster_effect", monster)

    assert events and reason is None
    assert (ox.zone, celtic.zone) == (ZoneType.GRAVEYARD, ZoneType.HAND)


@pytest.mark.parametrize("card, reason", [
    (ARMED_DRAGON_LV5, "Armed Dragon LV5 needs a monster in your hand."),
    (ARMED_DRAGON_LV7, "Armed Dragon LV7 needs a monster in your hand."),
    (TRIBE_INFECTING_VIRUS, "Tribe-Infecting Virus needs a card in your hand."),
], ids=["lv5", "lv7", "virus"])
def test_an_empty_hand_has_no_options_and_says_why(card, reason):
    """Each card says when its cost cannot be paid: no option, and the reason a person reads."""
    g, a, _b = _game()
    monster = _place(g, a.id, card, ZoneType.MONSTER_ZONE)
    activation = card.ygo_activation
    assert activation.options(g.state, a.id, monster) == []
    assert activation.refusal(g.state, a.id, monster, []) == reason
    assert len(reason.split()) <= 10


@pytest.mark.parametrize("card, reason", [
    (ARMED_DRAGON_LV5, "Armed Dragon LV5 discards a monster from your hand."),
    (ARMED_DRAGON_LV7, "Armed Dragon LV7 discards a monster from your hand."),
    (TRIBE_INFECTING_VIRUS, "Tribe-Infecting Virus discards a card from your hand."),
], ids=["lv5", "lv7", "virus"])
def test_a_pick_the_cost_cannot_take_is_refused_and_does_nothing(card, reason):
    """A pick that is not a card the cost takes (an opposing monster; for Armed Dragon, a Spell
    in the hand; two cards) is refused, and the effect discards and destroys nothing."""
    g, a, b = _game()
    monster = _place(g, a.id, card, ZoneType.MONSTER_ZONE)
    spell = _place(g, a.id, DARK_HOLE, ZoneType.HAND)
    ox = _place(g, a.id, BATTLE_OX, ZoneType.HAND)
    theirs = _place(g, b.id, FERAL_IMP, ZoneType.MONSTER_ZONE)
    activation = card.ygo_activation

    wrong = [[theirs.id], [spell.id, ox.id]] + ([[spell.id]] if card is not TRIBE_INFECTING_VIRUS else [])
    for picks in wrong:
        assert activation.refusal(g.state, a.id, monster, picks) == reason, picks
    assert activation.refusal(g.state, a.id, monster, [ox.id]) is None

    act(g, a.id, "activate_monster_effect", monster, wrong[-1])
    assert (spell.zone, ox.zone, theirs.zone) == (ZoneType.HAND, ZoneType.HAND, ZoneType.MONSTER_ZONE)


@pytest.mark.parametrize("card", [ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, TRIBE_INFECTING_VIRUS],
                         ids=["lv5", "lv7", "virus"])
def test_an_unpaid_cost_discards_and_destroys_nothing(card):
    """With an empty hand, neither the effect called directly (its activation event, through the
    pipeline) nor the engine's activation discards or destroys anything. (The engine still
    accepts the activation and spends the turn's use: YGO-7 makes it call ``refusal``.)"""
    g, a, b = _game()
    monster = _place(g, a.id, card, ZoneType.MONSTER_ZONE)
    theirs = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    processed = g.pipeline.emit(Event(
        type=EventType.YGO_ACTIVATE_MONSTER_EFFECT,
        payload={'monster_id': monster.id, 'card_id': monster.id, 'player': a.id, 'targets': []},
        source=monster.id, controller=a.id))
    events, _reason = act(g, a.id, "activate_monster_effect", monster)

    kinds = {e.type for e in processed + events}
    assert not kinds & {EventType.YGO_SEND_TO_GY, EventType.YGO_DESTROY}
    assert theirs.zone == ZoneType.MONSTER_ZONE and monster.zone == ZoneType.MONSTER_ZONE
