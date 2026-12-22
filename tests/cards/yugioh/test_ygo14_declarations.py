"""What the served Yu-Gi-Oh! cards declare about their activations, read by the engine, the legal
list and the server: each target's words, and the activation rule (``card_def.ygo_activation``)."""
from __future__ import annotations

import pytest

from ygo_card_rig import _game, _place
from src.cards.yugioh.decks import YGO_DECKS
from src.cards.yugioh.ygo_starter import BATTLE_OX, DARK_HOLE, LUSTER_DRAGON
from src.engine.types import CardType, ZoneType
from src.engine.yugioh_turn import ygo_targets

SERVED = {card.name: card for deck in YGO_DECKS.values() for card in deck.main + deck.extra}


def _words(text: str) -> int:
    """A word is a visible token that holds a letter (PLAN §3.2)."""
    return sum(1 for token in text.split() if any(ch.isalpha() for ch in token))


def test_every_served_target_reads_in_eight_words_or_fewer():
    """A refusal reads "Pick {what}." in at most 10 words, so each ``what`` holds at most 8."""
    long = {name: t.what for name, card in SERVED.items() for t in ygo_targets(card) if _words(t.what) > 8}
    assert long == {}


def test_a_card_with_an_activation_rule_declares_no_target():
    with_rule = [name for name, card in SERVED.items() if getattr(card, "ygo_activation", None)]
    assert with_rule
    assert [name for name in with_rule if ygo_targets(SERVED[name])] == []


def test_only_lava_golem_declares_targets_on_a_monster():
    """A monster's declaration is its own summon procedure (Lava Golem's); a monster's effect
    never declares one, or the monster could not be Normal Summoned."""
    declared = sorted(name for name, card in SERVED.items()
                      if CardType.YGO_MONSTER in card.characteristics.types and ygo_targets(card))
    assert declared == ["Lava Golem"]


@pytest.mark.parametrize("name", sorted(n for n, c in SERVED.items() if getattr(c, "ygo_activation", None)))
def test_every_option_names_cards_of_this_game_and_is_taken(name):
    """Each served card's ``options``, in a position where it has some, name objects of the game,
    and its own ``refusal`` takes each of them."""
    card_def = SERVED[name]
    g, a, b = _game()
    monster = CardType.YGO_MONSTER in card_def.characteristics.types
    card = _place(g, a.id, card_def, ZoneType.MONSTER_ZONE if monster else ZoneType.HAND)
    for owner in (a.id, b.id):
        _place(g, owner, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    _place(g, a.id, BATTLE_OX, ZoneType.HAND)
    _place(g, a.id, DARK_HOLE, ZoneType.HAND)

    activation = card_def.ygo_activation
    options = activation.options(g.state, a.id, card)
    assert options
    for picks in options:
        assert all(pick in g.state.objects for pick in picks), picks
        assert activation.refusal(g.state, a.id, card, picks) is None, picks
    assert activation.refusal(g.state, a.id, card, []) is None
