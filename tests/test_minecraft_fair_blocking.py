"""Minecraft combat is fair and says why it refuses.

A person attacked with one mob per request, and blocking never tapped, so one
bot blocker blocked every one of those attacks in a turn (the play note's
break 4: the bot's Bamboo Farmer blocked a Zombie, then a Scout). The engine
also dropped an illegal attacker or block without a word and took the rest.

Now a mob blocks at most once a turn, and a declaration or a block answer is
taken whole or refused whole with its reason. A person's turn ended after 200
moves, refused ones counted, and a refused block was never asked again; now
only End Turn ends the turn, and the block prompt asks until it has an answer.
"""

from __future__ import annotations

import asyncio

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine import minecraft as mc
from src.engine import minecraft_turn
from src.engine.game import Game
from src.engine.types import EventType, ZoneType


def _duel():
    game = Game(mode="minecraft")
    a = game.add_player("A")
    d = game.add_player("D")
    game.setup_minecraft_player(a, [])
    game.setup_minecraft_player(d, [])
    game.state.active_player = a.id
    return game, a, d


def _put(game, owner, name, *, sick=False):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(name=card.name, owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
                             characteristics=card.characteristics, card_def=card)
    obj.controller = owner.id
    obj.state.summoning_sickness = sick
    return obj


def _attack(game, player, *pairs, auto_block=False):
    attacks = [{"attacker_id": obj.id, "target_column": col} for obj, col in pairs]
    return mc.declare_attackers(game, player.id, attacks, auto_block=auto_block)[:2]


def _block(game, defender, *pairs):
    blocks = [{"attacker_id": attacker.id, "blocker_id": blocker.id} for attacker, blocker in pairs]
    return mc.declare_blockers(game, defender.id, blocks)[:2]


def _declarations(game):
    return sum(1 for e in game.state.event_log if e.type == EventType.MC_DECLARE_ATTACKERS)


def test_one_snow_golem_cannot_block_two_declarations_in_a_turn():
    game, a, d = _duel()
    zombie, spider = _put(game, a, "Zombie"), _put(game, a, "Spider")
    golem = _put(game, d, "Snow Golem")

    assert _attack(game, a, (zombie, 0)) == (True, "Awaiting blockers")
    assert _block(game, d, (zombie, golem)) == (True, "Combat resolved")
    assert golem.zone == ZoneType.BATTLEFIELD

    assert _attack(game, a, (spider, 1)) == (True, "Awaiting blockers")
    assert golem.id not in game.state.minecraft_combat["legal_blockers"]
    assert _block(game, d, (spider, golem)) == (False, "Snow Golem already blocked this turn")
    assert _block(game, d) == (True, "Combat resolved")

    # The next turn starts: the Golem may block again.
    mc.reset_for_turn(game.state, d.id)
    assert golem in mc.legal_blockers(game.state, d.id)


def test_the_bots_block_choice_blocks_once_a_turn():
    game, a, d = _duel()
    z1, z2 = _put(game, a, "Zombie"), _put(game, a, "Zombie")
    _put(game, d, "Snow Golem")
    d.life = 3

    assert _attack(game, a, (z1, 0), auto_block=True) == (True, "Combat resolved")
    assert d.life == 3
    assert _attack(game, a, (z2, 1), auto_block=True) == (True, "Combat resolved")
    assert d.life == 1


def test_a_declaration_with_one_illegal_attacker_is_refused_with_its_reason():
    game, a, d = _duel()
    zombie, spider = _put(game, a, "Zombie"), _put(game, a, "Spider", sick=True)
    combat = dict(game.state.minecraft_combat or {})

    assert _attack(game, a, (zombie, 0), (spider, 1)) == (False, "Spider is not ready")
    assert _attack(game, a, (zombie, 0), (zombie, 1)) == (False, "Zombie is declared twice")

    assert not zombie.state.tapped and not zombie.state.attacking
    assert _declarations(game) == 0
    assert (game.state.minecraft_combat or {}) == combat


def test_a_block_answer_with_one_illegal_pair_is_refused_with_its_reason():
    game, a, d = _duel()
    ghast, zombie = _put(game, a, "Ghast"), _put(game, a, "Zombie")
    wolf, golem = _put(game, d, "Wolf Pack"), _put(game, d, "Snow Golem")
    assert _attack(game, a, (ghast, 0), (zombie, 1)) == (True, "Awaiting blockers")

    assert _block(game, d, (ghast, wolf), (zombie, golem)) == (False, "Only Aerial or Reach can block Ghast")
    assert [o.state.damage for o in (ghast, zombie, wolf, golem)] == [0, 0, 0, 0]
    assert d.life == 20
    assert game.state.minecraft_combat["phase"] == "declare_blockers"

    golem.state.tapped = True
    assert _block(game, d, (zombie, golem)) == (False, "Snow Golem is exhausted")
    golem.state.tapped = False

    assert _block(game, d, (zombie, golem)) == (True, "Combat resolved")
    assert d.life == 15


def test_every_other_refusal_names_its_reason():
    game, a, d = _duel()
    zombie, spider, ghast = _put(game, a, "Zombie"), _put(game, a, "Spider"), _put(game, a, "Ghast")
    golem, wolf = _put(game, d, "Snow Golem"), _put(game, d, "Wolf Pack")
    worker = _put(game, a, "Steve's Helper")

    worker.state.tapped = True
    assert _attack(game, a, (zombie, 0), (worker, 1)) == (False, "Steve's Helper is exhausted")
    assert _attack(game, a, (zombie, 0), (golem, 1)) == (False, "Not your mob")
    assert _attack(game, a, (zombie, 0), (spider, 1)) == (True, "Awaiting blockers")

    assert _block(game, d, (ghast, golem)) == (False, "That mob is not attacking")
    assert _block(game, d, (zombie, golem), (zombie, wolf)) == (False, "Zombie can have only one blocker")
    assert _block(game, d, (zombie, golem), (spider, golem)) == (False, "Snow Golem can block only one attacker")
    assert _block(game, d, (zombie, spider)) == (False, "Not your mob")
    assert game.state.minecraft_combat["phase"] == "declare_blockers"
    assert d.life == 20


def _ask(tm, answers):
    """A person's prompt that answers ``answers`` in order and records, at each
    ask, the answer the engine stored for the move before."""
    seen = []

    async def ask(pid, state):
        seen.append(tm.human_action_result)
        return answers[len(seen) - 1]

    tm.human_action_handler = ask
    return seen


def _mine(worker, biome):
    return {"action_type": "MC_ASSIGN_WORKER", "worker_id": worker.id, "biome_index": biome}


def test_200_refused_moves_do_not_end_a_persons_turn():
    game, a, d = _duel()
    worker = _put(game, a, "Steve's Helper", sick=True)
    tm = game.turn_manager
    answers = [_mine(worker, 0)] * 201 + [
        {"action_type": "MC_AVATAR_ACTION", "kind": "mine", "biome_index": 0},
        {"action_type": "MC_END_TURN"},
    ]
    seen = _ask(tm, answers)

    events = asyncio.run(tm._run_human_turn(a.id))

    assert len(seen) == 203
    assert seen[201] == (False, "Worker is not ready")
    assert seen[202] == (True, "Mined biome")
    assert game.state.minecraft_biomes[a.id][0]["mined"]
    assert events[-1].type == EventType.MC_END_TURN


def test_at_the_move_limit_a_person_is_told_and_the_turn_goes_on(monkeypatch):
    monkeypatch.setattr(minecraft_turn, "MAX_MOVES_PER_TURN", 2)
    game, a, d = _duel()
    w1, w2 = _put(game, a, "Steve's Helper"), _put(game, a, "Steve's Helper")
    tm = game.turn_manager
    seen = _ask(tm, [
        {"action_type": "MC_AVATAR_ACTION", "kind": "mine", "biome_index": 0},
        _mine(w1, 1),
        _mine(w2, 2),
        _mine(w2, 2),
        {"action_type": "MC_END_TURN"},
    ])

    asyncio.run(tm._run_human_turn(a.id))

    assert seen[1:] == [
        (True, "Mined biome"),
        (True, "Mined biome"),
        (False, "Move limit reached: end the turn"),
        (False, "Move limit reached: end the turn"),
    ]
    assert not game.state.minecraft_biomes[a.id][2]["mined"]
    assert not w2.state.tapped
    assert tm.human_action_result == (True, "Turn ended")


def test_the_block_prompt_asks_again_after_a_refused_block():
    game, a, d = _duel()
    ghast = _put(game, a, "Ghast")
    wolf = _put(game, d, "Wolf Pack")
    tm = game.turn_manager
    assert _attack(game, a, (ghast, 0)) == (True, "Awaiting blockers")
    seen = _ask(tm, [
        {"action_type": "MC_DECLARE_BLOCKERS", "blockers": [{"attacker_id": ghast.id, "blocker_id": wolf.id}]},
        {"action_type": "MC_DECLARE_BLOCKERS", "blockers": []},
    ])

    asyncio.run(tm._run_pending_block_prompt())

    assert len(seen) == 2
    assert seen[1] == (False, "Only Aerial or Reach can block Ghast")
    assert tm.human_action_result == (True, "Combat resolved")
    assert d.life == 15
