"""The legacy SCP bot's seams the server asks one at a time (src/ai/scp_adapter.py).

``act`` takes one action, so the server can send the state after each of the bot's actions;
``take_turn`` is a loop of ``act``. ``discard`` and ``neutralize`` answer the seat's own
end-of-turn discard and sentry choice; ``rez_policy`` its rez as the Foundation.
"""
from __future__ import annotations

import asyncio

from src.ai.core.fork import fork
from src.ai.scp_adapter import SCPAIAdapter, foundation_rez_policy
from src.cards.scp import foundation as F
from src.cards.scp import insurgency as I
from src.engine import scp
from tests.test_scp_actions import PAIRINGS, give, new_game, rec, run_position, scp_digest


def test_discard_keeps_real_anomalies_and_drops_the_dearest_card_held_longest():
    g, fid, _iid = new_game(rng_seed=1)
    for oid in scp.hand_ids(g.state, fid):
        scp.discard_card(g, fid, oid)
    for cd in (F.SENTIENT_LOCKBOX, F.MANDATORY_AUDIT, F.BLAST_DOOR, F.SITE_DIRECTOR,
               F.HONEYPOT_CELL, F.CONTAINMENT_RECOVERY, F.SEALED_VAULT):
        give(g, fid, cd)
    bot = SCPAIAdapter("medium")
    answers = []
    while scp.hand_ids(g.state, fid):
        oid = bot.discard(g, fid)
        answers.append(g.state.objects[oid].name)
        scp.discard_card(g, fid, oid)
    assert answers[:3] == ["Containment Recovery", "Mandatory Audit", "Site Director"]
    # then the trap (a Value-0 anomaly) and the layer; the real anomalies only once nothing else is left
    assert answers[3:] == [F.HONEYPOT_CELL.name, "Blast Door", F.SENTIENT_LOCKBOX.name, F.SEALED_VAULT.name]


def test_twenty_four_act_calls_play_the_turn_take_turn_plays():
    async def play(fl, il, seed):
        g, fid, iid = new_game(fl, il, seed=seed, rng_seed=seed, rng=False)
        bots = {fid: SCPAIAdapter("medium"), iid: SCPAIAdapter("hard")}
        tm = g.turn_manager
        turns = 0
        while not g.is_game_over() and turns < 60:
            tm.begin_turn()
            seat = tm.turn_state.active_player_id
            copy = fork(g)
            events = await bots[seat].take_turn(seat, g.state, g)
            stepped = []
            for _ in range(24):
                stepped += bots[seat].act(copy, seat)[1]
            assert scp_digest(copy) == scp_digest(g), (fl, il, seed, turns)
            assert [e.type for e in stepped] == [e.type for e in events]
            tm.finish_turn(seat)
            turns += 1
        return turns

    for k, (fl, il) in enumerate(PAIRINGS[::7]):
        assert asyncio.run(play(fl, il, 30 + k)) > 4


def test_act_hands_its_rez_policy_to_the_insurgencys_runs():
    # A lone breakable Blast Door the legacy policy would not rez (scp_adapter.py: a lone breakable
    # barrier is wasted Funding); a policy handed in that always rezzes does rez it. Three breakers of
    # two types and 10 Cells: the medium chooser skips building its rig and strikes the heat-3 cell.
    g, fid, iid, target, anomaly, (door,), _ = run_position(
        [F.BLAST_DOOR], [I.INFILTRATOR, I.GHOST, I.GHOST], f_credits=10, i_credits=10)
    anomaly.state.scp_advancement = 3
    asked = []

    def always(frec, layer):
        asked.append(layer.id)
        return True

    copy = fork(g)
    bot = SCPAIAdapter("medium")
    assert bot.act(copy, iid)[0]
    assert not copy.state.objects[door.id].state.scp_rezzed  # the legacy policy declines
    assert bot.act(g, iid, rez_policy=always)[0]
    assert asked == [door.id] and door.state.scp_rezzed


def test_the_foundation_seats_answers():
    g, fid, iid, target, anomaly, (door,), (old, new) = run_position(
        [F.BLAST_DOOR], [I.INFILTRATOR, I.GHOST], f_credits=10)
    bot = SCPAIAdapter("hard")
    assert bot.neutralize(g, iid) == old.id
    policy, legacy = bot.rez_policy(g, iid), foundation_rez_policy(g, iid)
    assert policy(rec(g, fid), door) == legacy(rec(g, fid), door)
