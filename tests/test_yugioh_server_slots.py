"""The Yu-Gi-Oh! client state sends each Monster Zone and Spell & Trap Zone as its 5 slots.

The engine's zone list holds only the slots it has reached, ``[]`` at the start, so a client
that looks for an empty slot found none and no hand card could be dragged (``yugioh.play.md``
break 6). Each test plays a real match up to the person's first decision
(``tests/test_yugioh_server_path.py``'s ``_persons_turn``) and reads ``get_client_state``.
"""
from __future__ import annotations

from src.cards.yugioh.ygo_starter import LUSTER_DRAGON, MIRROR_FORCE
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest
from tests.test_yugioh_battle import _place
from tests.test_yugioh_server_path import _persons_turn, _run


def test_the_first_decision_sends_five_slots_in_each_zone():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            state = session.get_client_state(human)
            return {(kind, "person" if pid == human else "bot"): len(slots)
                    for kind, zones in (("monster", state.monster_zones), ("spell_trap", state.spell_trap_zones))
                    for pid, slots in zones.items()}

    assert _run(run()) == {("monster", "person"): 5, ("monster", "bot"): 5,
                           ("spell_trap", "person"): 5, ("spell_trap", "bot"): 5}


def test_after_mirror_force_the_survivor_is_sent_in_its_own_slot():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            zone = g.state.zones[f"monster_zone_{bot}"]
            for oid in [o for o in zone.objects if o]:  # the bot's first monster goes
                g.turn_manager._send_to_graveyard(oid, g.state.objects[oid].owner)
            zone.objects.clear()
            for _ in range(2):
                _place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            defender = _place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_up_def")
            trap = _place(g, human, MIRROR_FORCE, ZoneType.SPELL_TRAP_ZONE)
            trap.state.face_down, trap.state.turns_set = True, 1
            answer = await session.handle_action(PlayerActionRequest(
                player_id=human, action_type="YGO_ACTIVATE", card_id=trap.id))
            slots = session.get_client_state(human).monster_zones[bot]
            return answer, [None if c is None else c.id for c in slots], defender.id

    answer, slots, defender = _run(run())
    assert answer == (True, "")
    assert slots == [None, None, defender, None, None]
