"""A person's pick reaches the card: a live match, the request a browser sends.

The match is made by the match route (``tests/server/test_mode_loop.py``'s ``new_match``) and
played to the person's first Main Phase; the cards are placed as
``tests/test_yugioh_server_path.py`` places them, and the session is closed in the test.
"""
from __future__ import annotations

from ygo_card_rig import _place
from src.cards.yugioh.ygo_optimized import TRIBE_INFECTING_VIRUS
from src.cards.yugioh.ygo_starter import LUSTER_DRAGON
from src.engine.types import ZoneType
from tests.test_yugioh_server_path import _persons_turn, _run, _send


def test_a_persons_tribe_infecting_virus_discards_the_card_they_pick():
    """Tribe-Infecting Virus: "Discard 1 card": the card the person names in ``targets``, the
    third in their hand, is the one discarded."""
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            virus = _place(g, human, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
            dragons = [_place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE) for _ in range(2)]
            hand = list(g.state.zones[f"hand_{human}"].objects)
            answer, lines = await _send(session, human, action_type="YGO_ACTIVATE", card_id=virus.id,
                                        targets=[[hand[2]]])
            return answer, lines, [g.state.objects[c].zone for c in hand[:3]], {d.zone for d in dragons}

    answer, lines, zones, dragon_zones = _run(run())
    assert answer == (True, "")
    assert zones == [ZoneType.HAND, ZoneType.HAND, ZoneType.GRAVEYARD]
    assert dragon_zones == {ZoneType.GRAVEYARD}
    assert lines == ["Human activated Tribe-Infecting Virus's effect!"]
