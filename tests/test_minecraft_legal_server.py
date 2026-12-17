"""A person's Minecraft moves go through the legal-action list's one rules path.

``MinecraftTurnManager.execute_action`` is ``minecraft_legal_actions.apply`` of the move, so the moves a
person is offered and the rules a person meets are one. A person's attack declaration waits for the
defender's block: a bot defender answers at once, and a defender that is not a bot is asked. Before, the
engine blocked for every defender with the bot's choice, so an Ultra seat or a second person attacked by a
person was never asked (MC-4's brief writer; PLAN §4.7, MC-11's row).
"""
from __future__ import annotations

import asyncio

import pytest

from src.ai.minecraft_adapter import MinecraftAIAdapter
from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft_legal_actions as rules
from src.engine.game import Game
from src.engine.types import EventType, ZoneType


def _duel(*, bot_defends: bool):
    game = Game(mode="minecraft")
    a, d = game.add_player("A"), game.add_player("D")
    game.setup_minecraft_player(a, [])
    game.setup_minecraft_player(d, [])
    game.turn_manager.set_turn_order([a.id, d.id])
    game.state.active_player = a.id
    if bot_defends:
        game.set_ai_player(d.id)
        game.turn_manager.set_ai_handler(MinecraftAIAdapter())
    return game, a, d


def _put(game, owner, name):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(name=card.name, owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
                             characteristics=card.characteristics, card_def=card)
    obj.controller = owner.id
    obj.state.summoning_sickness = False
    return obj


def _scripted(tm, answers):
    """A person's prompt for each seat: answers ``answers[seat]`` in order and records who was asked and the
    answer the engine stored for the move before."""
    asked = []

    async def ask(pid, state):
        asked.append((pid, tm.human_action_result))
        return answers[pid].pop(0)

    tm.human_action_handler = ask
    return asked


def _attack(zombie):
    return {"action_type": "MC_DECLARE_ATTACKERS", "attackers": [{"attacker_id": zombie.id, "target_column": 0}]}


def test_a_persons_attack_asks_a_defender_that_is_not_a_bot_to_block():
    game, a, d = _duel(bot_defends=False)
    zombie, golem = _put(game, a, "Zombie"), _put(game, d, "Iron Golem")
    tm = game.turn_manager
    asked = _scripted(tm, {
        a.id: [_attack(zombie), {"action_type": "MC_END_TURN"}],
        d.id: [{"action_type": "MC_DECLARE_BLOCKERS",
                "blockers": [{"attacker_id": zombie.id, "blocker_id": golem.id}]}],
    })

    asyncio.run(tm._run_human_turn(a.id))

    assert [pid for pid, _ in asked] == [a.id, d.id, a.id]
    assert asked[1][1] == (True, "Awaiting blockers")
    assert game.state.minecraft_combat["blockers"] == [{"attacker_id": zombie.id, "blocker_id": golem.id}]
    assert d.life == 20


def test_a_persons_attack_on_a_bot_is_blocked_by_the_bot_and_answered_with_the_combat():
    game, a, d = _duel(bot_defends=True)
    zombie = _put(game, a, "Zombie")
    tm = game.turn_manager
    asked = _scripted(tm, {a.id: [_attack(zombie), {"action_type": "MC_END_TURN"}]})

    asyncio.run(tm._run_human_turn(a.id))

    assert [pid for pid, _ in asked] == [a.id, a.id]
    assert asked[1][1] == (True, "Combat resolved")
    assert game.state.minecraft_combat["phase"] == "complete"
    assert d.life == 18


def _fog_at_the_last_bed(game, a, d):
    """The attacker's The Man From The Fog (when it attacks, 2 to the defending avatar) and the defender's only
    Bed, alone in column 0, with the defender at 2 life: one declaration takes both the avatar and the Bed."""
    fog, bed = _put(game, a, "The Man From The Fog"), _put(game, d, "Bed")
    grid = game.state.minecraft_grid[d.id]
    for y in range(3):
        for x in range(3):
            grid[y][x] = None
    bed.state.mc_grid_x, bed.state.mc_grid_y = 0, 2
    grid[2][0] = bed.id
    d.life = 2
    return fog, bed


def _deaths(game):
    return [e.type for e in game.state.event_log if e.type in (EventType.MC_RESPAWN, EventType.PLAYER_LOSES)]


@pytest.mark.parametrize("bot_defends", [True, False], ids=["bot defends", "person defends"])
def test_a_persons_attack_that_kills_the_avatar_and_its_last_bed_gives_no_respawn(bot_defends):
    """``resolve_combat``'s rule: avatar deaths are checked once, after every attack of a declaration, its attack
    triggers included. The trigger's 2 and the Bed the attack destroys are one declaration's, so the defender
    loses, as when the engine blocked inside ``declare_attackers``. Checked between the trigger and the combat,
    the avatar respawned at the Bed the combat then destroyed."""
    game, a, d = _duel(bot_defends=bot_defends)
    fog, bed = _fog_at_the_last_bed(game, a, d)
    tm = game.turn_manager
    answers = {a.id: [_attack(fog), {"action_type": "MC_END_TURN"}]}
    if not bot_defends:
        answers[d.id] = [{"action_type": "MC_DECLARE_BLOCKERS", "blockers": []}]
    _scripted(tm, answers)

    asyncio.run(tm._run_human_turn(a.id))

    assert bed.zone != ZoneType.BATTLEFIELD
    assert d.has_lost
    assert _deaths(game) == [EventType.PLAYER_LOSES]


def test_apply_checks_avatar_deaths_after_the_combat_a_declaration_waits_for():
    """The ladder's and a fork's path: ``apply`` of a declaration leaves the avatar at 0 and unchecked while
    the block is owed; ``apply`` of the block resolves the combat and the defender loses."""
    game, a, d = _duel(bot_defends=False)
    fog, bed = _fog_at_the_last_bed(game, a, d)

    declared = rules.apply(game, rules.MCAction("declare", a.id, attackers=((fog.id, 0),)))
    assert (declared.ok, declared.reason) == (True, "Awaiting blockers")
    assert (d.life, d.has_lost, _deaths(game)) == (0, False, [])
    assert rules.decision(game).seat == d.id

    blocked = rules.apply(game, rules.MCAction("block", d.id))
    assert blocked.ok
    assert bed.zone != ZoneType.BATTLEFIELD
    assert d.has_lost
    assert _deaths(game) == [EventType.PLAYER_LOSES]
    assert rules.decision(game) is None


# ---------------------------------------------------------------------------
# Through a live match: what the person is offered, and the block's log line
# ---------------------------------------------------------------------------

def _live(check):
    """Run ``check(session, human, bot, loop_task)`` on the human's first turn of a match made by the match
    route, the human given 9 of each material (as tests/test_minecraft_targets.py does)."""
    from src.engine import minecraft as mc
    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    async def run():
        session, human, bot = await new_match("minecraft")

        async def push(_pid, _dump):
            return None

        session.on_state_change = push

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, human, loop_task)
            for material in mc.MATERIALS:
                session.game.state.players[human].mc_materials[material] = 9
            await check(session, human, bot, loop_task)
        finally:
            loop_task.cancel()

    asyncio.run(run())


def _place(session, pid, name, zone=ZoneType.BATTLEFIELD):
    card = MINECRAFT_CARDS[name]
    obj = session.game.create_object(name=card.name, owner_id=pid, zone=zone, characteristics=card.characteristics,
                                     card_def=card)
    obj.controller = pid
    obj.state.summoning_sickness = False
    return obj


def _legal(session, viewer):
    return session.get_client_state(viewer).mode_state["legal"]


def _request(viewer, offer):
    from src.server.models import PlayerActionRequest

    return PlayerActionRequest(player_id=viewer, **offer["request"])


def test_a_persons_block_writes_a_line_naming_the_blocker():
    from src.server.models import PlayerActionRequest

    async def check(session, human, bot, loop_task):
        raider = _place(session, bot, "Zombie")
        golem = _place(session, human, "Iron Golem")
        await session.handle_action(PlayerActionRequest(action_type="MC_END_TURN", player_id=human))
        loop = asyncio.get_running_loop()
        deadline = loop.time() + 60
        while not (session._pending_player_id == human
                   and (session.game.state.minecraft_combat or {}).get("phase") == "declare_blockers"):
            assert loop.time() < deadline and not loop_task.done(), "the bot never attacked"
            await asyncio.sleep(0.005)
        offered = session.get_client_state(human).mode_state.get("legal") or []
        pair = [{"attacker_id": raider.id, "blocker_id": golem.id}]

        answer = await session.handle_action(
            PlayerActionRequest(action_type="MC_DECLARE_BLOCKERS", player_id=human, blockers=pair))

        assert answer == (True, "Combat resolved")
        line = session._game_log[-1]
        assert line.text == "Human blocked Zombie with Iron Golem."
        assert (line.icon, line.card_ids) == ("block", [golem.id])
        assert [o["disabled_reason"] for o in offered if o["request"].get("blockers") == pair] == [None]

    _live(check)


def test_the_person_is_told_each_hand_cards_targets_through_legal():
    from src.engine import minecraft as mc

    async def check(session, human, bot, loop_task):
        putrefy = _place(session, human, "Putrefy", ZoneType.HAND)
        tnt = _place(session, human, "TNT Blast", ZoneType.HAND)
        zombie_card = _place(session, human, "Zombie", ZoneType.HAND)
        zombie = _place(session, bot, "Zombie")
        for y in range(mc.GRID_SIZE):
            session.game.state.minecraft_grid[bot][y][1] = None
        wall = _place(session, bot, "Cobblestone Wall")
        wall.state.mc_grid_x, wall.state.mc_grid_y = 1, 2
        session.game.state.minecraft_grid[bot][2][1] = wall.id

        legal = _legal(session, human)

        def targets(card):
            plays = [o for o in legal if o["kind"] == "play" and o["request"]["card_id"] == card.id]
            assert all(o["disabled_reason"] is None for o in plays)
            return [o["request"].get("targets", [[None]])[0][0] for o in plays]

        mine = [m.id for m in mc.battle_row(session.game.state, human)]
        assert targets(putrefy) == [m.id for m in mc.battle_row(session.game.state, bot)] + mine
        assert zombie.id in targets(putrefy) and wall.id not in targets(putrefy)
        assert {zombie.id, wall.id, bot} <= set(targets(tnt)) and targets(tnt)[-1] == bot
        assert human not in targets(tnt)
        assert targets(zombie_card) == [None]
        assert _legal(session, bot) == [] and _legal(session, None) == []

    _live(check)


def test_explore_on_a_level_3_biome_and_a_spent_discount_are_offered_disabled_and_refused_with_their_reasons():
    from src.engine import minecraft as mc

    async def check(session, human, bot, loop_task):
        state = session.game.state
        assert state.minecraft_day_phase == "day"
        state.minecraft_biomes[human][0] = dict(mc.BIOME_UPGRADES["Old Growth Forest"], yields={"wood": 2})
        first, second = _place(session, human, "Cobblestone Wall", ZoneType.HAND), \
            _place(session, human, "Cobblestone Wall", ZoneType.HAND)
        state.players[human].mc_materials.update({m: 0 for m in mc.MATERIALS} | {"stone": 2})

        (explore,) = [o for o in _legal(session, human)
                      if o["request"] == {"action_type": "MC_AVATAR_ACTION", "action_kind": "explore", "biome_index": 0}]
        assert explore["disabled_reason"] == "Biome cannot be upgraded further"
        assert await session.handle_action(_request(human, explore)) == (False, "Biome cannot be upgraded further")

        place = next(o for o in _legal(session, human) if o["request"].get("card_id") == first.id)
        assert await session.handle_action(_request(human, place)) == (True, "Card played")
        (spent,) = [o for o in _legal(session, human) if o["request"].get("card_id") == second.id]
        assert spent["disabled_reason"] == "Not enough materials"
        assert await session.handle_action(_request(human, spent)) == (False, "Not enough materials")

    _live(check)
