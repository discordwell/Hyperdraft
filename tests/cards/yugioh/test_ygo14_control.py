"""Brain Control gives the monster back at the End Phase; Stamping Destruction needs a Dragon.

Moves go through ``_execute_action``; the End Phase and the next turn are the turn manager's
own (``_enter_phase`` and ``run_turn``).
"""
from __future__ import annotations

import asyncio

from ygo_card_rig import _game, _place, act, end_phase, set_card, zone_of
from src.cards.yugioh.ygo_optimized import BRAIN_CONTROL, STAMPING_DESTRUCTION
from src.cards.yugioh.ygo_starter import BATTLE_OX, DARK_HOLE, LUSTER_DRAGON, MIRROR_FORCE
from src.engine.types import EventType, ZoneType


class _AttacksDirectlyWith:
    """A bot seat that ends its main phases and attacks directly once with ``attacker_id``."""

    def __init__(self, attacker_id: str):
        self.attacker_id = attacker_id
        self.attacked = False

    def get_main_phase_action(self, pid, state, turn_state):
        return {"action_type": "end_phase"}

    def should_enter_battle(self, pid, state):
        return True

    def get_battle_action(self, pid, state, turn_state):
        if self.attacked:
            return {"action_type": "end_phase"}
        self.attacked = True
        return {"action_type": "declare_attack", "attacker_id": self.attacker_id, "target_id": None}


def test_brain_control_gives_the_monster_back_at_the_end_phase():
    """Brain Control: "Pay 800 LP; take control of 1 opponent's face-up monster until the End
    Phase." After A's End Phase it is B's again, and on B's next turn B attacks with it."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    brain = _place(g, a.id, BRAIN_CONTROL, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", brain, [luster.id])

    assert events and reason is None and a.lp == 7200
    assert zone_of(g, luster) == f"monster_zone_{a.id}" and luster.controller == a.id

    end_phase(g, a.id)
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id

    tm = g.turn_manager
    tm._advance_turn()
    tm.ai_players = {a.id, b.id}
    tm.set_ai_handler(_AttacksDirectlyWith(luster.id))
    asyncio.run(tm.run_turn())
    assert a.lp == 7200 - 1900
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id


def test_brain_control_with_your_monster_zone_full_is_refused_before_its_cost():
    """Brain Control targets a monster you have room to take: with your Monster Zone full it is
    refused, no LP is paid, and the monster stays where it is."""
    g, a, b = _game()
    luster = _place(g, b.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    for _ in range(5):
        _place(g, a.id, BATTLE_OX, ZoneType.MONSTER_ZONE)
    brain = _place(g, a.id, BRAIN_CONTROL, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", brain, [luster.id])

    assert (events, reason) == ([], "Brain Control can't target that.")
    assert a.lp == 8000 and brain.zone == ZoneType.HAND
    assert zone_of(g, luster) == f"monster_zone_{b.id}" and luster.controller == b.id


def test_stamping_destruction_with_no_dragon_is_refused():
    """Stamping Destruction: "If you control a face-up Dragon": with none it is refused, nothing is
    destroyed and no LP is lost. A face-down Dragon does not count."""
    g, a, b = _game()
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def")
    trap = set_card(g, b.id, MIRROR_FORCE)
    stamping = _place(g, a.id, STAMPING_DESTRUCTION, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", stamping, [trap.id])

    assert (events, reason) == ([], "Stamping Destruction can't target that.")
    assert trap.zone == ZoneType.SPELL_TRAP_ZONE and stamping.zone == ZoneType.HAND
    assert (a.lp, b.lp) == (8000, 8000)


def test_stamping_destruction_with_a_dragon_destroys_and_burns_500():
    """Stamping Destruction: "Destroy 1 Spell/Trap and inflict 500 damage.\""""
    g, a, b = _game()
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
    trap = set_card(g, b.id, DARK_HOLE)
    stamping = _place(g, a.id, STAMPING_DESTRUCTION, ZoneType.HAND)

    events, reason = act(g, a.id, "activate_spell", stamping, [trap.id])

    assert events and reason is None
    assert trap.zone == ZoneType.GRAVEYARD and (a.lp, b.lp) == (8000, 7500)
    burn = next(e for e in events if e.type == EventType.YGO_LP_CHANGED)
    assert burn.payload == {'player': b.id, 'amount': -500, 'new_lp': 7500, 'source': 'Stamping Destruction'}


def test_a_person_with_only_a_face_down_dragon_is_told_and_shown_the_dragon_must_be_face_up():
    """Through the board (the wave-6 verifier): the server offers Stamping Destruction no target, the board
    sends it with none, and the refusal names the Dragon it needs. The card's shown text must say that the
    Dragon is face-up, since a face-down one does not count."""
    from types import SimpleNamespace

    from src.server.modes.ygo import _card_picks

    g, a, b = _game()
    _place(g, a.id, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def")
    set_card(g, b.id, MIRROR_FORCE)
    stamping = _place(g, a.id, STAMPING_DESTRUCTION, ZoneType.HAND)

    assert [t["ids"] for t in _card_picks(SimpleNamespace(game=g), g.state, a.id)[stamping.id]["targets"]] == [[]]
    assert act(g, a.id, "activate_spell", stamping) == ([], "Pick a Spell or Trap; you need a Dragon.")
    assert STAMPING_DESTRUCTION.text.startswith("If you control a face-up Dragon:")
