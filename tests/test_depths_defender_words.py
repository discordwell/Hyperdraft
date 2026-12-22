"""The Defender refusal reads in a player's words.

Regression (DEP-10 step 1.4): at the wave-6 cut a person's volley naming a Listening Post (Defender)
was refused "Listening Post: Defender: can't attack", two colons and the keyword as a label. It is
now the Vessel's name once and at most five words: "Listening Post: Has Defender".
"""
from __future__ import annotations

from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from tests.test_depths_human_combat import _engine_game, _vessel


def test_a_volley_naming_a_defender_is_refused_in_a_players_words():
    game, a, b = _engine_game()
    state = game.state
    state.active_player = a
    post = _vessel(game, a, "Listening Post", DepthBand.PERISCOPE)
    enemy = depths.get_flagship(b, state)

    ok, reason, specs = A.read_volley(state, a, [{"attacker_id": post.id, "target_id": enemy.id}])

    assert (ok, reason, specs) == (False, "Listening Post: Has Defender", [])
    assert reason.count(":") == 1 and len(reason.split(": ", 1)[1].split()) <= 5
