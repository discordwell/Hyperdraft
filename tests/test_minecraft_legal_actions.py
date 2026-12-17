"""Minecraft's legal-action list and its one rules path (``src/engine/minecraft_legal_actions.py``).

- The property: at every decision of 20 seeded random-legal games played through ``apply``, every
  enabled offer applies on a fork and changes the game; every disabled offer is refused on a fork with
  exactly its reason and changes nothing; sampled whole declarations and block answers of enabled
  offers are taken whole, and one holding a disabled offer is refused with that offer's reason.
- The fuzz (minecraft.md §7 unit 12): at the same decisions, every raw move a client can send, made
  through the engine call the server's path makes, is accepted only if an enabled offer is that move.
- The puzzle positions agree: on each position of ``tests/ai/minecraft/puzzles.yaml`` the loader's
  accepted list, its multi-mob declarations and multi-pair blocks aside, is the enabled offers.
- The row's cases (PLAN §4.7, MC-9) and ``apply`` stepping across a turn's end.
"""
from __future__ import annotations

import asyncio
import random

import pytest

from src.ai.core.fork import fork, state_digest
from src.cards.minecraft import MINECRAFT_CARDS, MINECRAFT_STARTER_DECKS
from src.engine import minecraft as mc
from src.engine import minecraft_legal_actions as L
from src.engine.game import Game
from src.engine.types import CardType, ZoneType
from tests.ai.minecraft import puzzle_setup as P

DECKS = list(MINECRAFT_STARTER_DECKS)
MAX_TURNS = 16


def deal(seed: int, deck_a: str, deck_b: str) -> Game:
    """A dealt game at its first decision: the seats' decks shuffled from ``seed``, then ``start``."""
    game = Game(mode="minecraft")
    game.state.rng_seed = seed
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_minecraft_player(a, MINECRAFT_STARTER_DECKS[deck_a]())
    game.setup_minecraft_player(b, MINECRAFT_STARTER_DECKS[deck_b]())
    game.shuffle_library(a.id)
    game.shuffle_library(b.id)
    L.start(game)
    return game


def _digest(game) -> str:
    return state_digest(game, L.state_facts(game))


# ---------------------------------------------------------------------------
# Raw moves: what a client can send, made through the engine call the server's path makes
# ---------------------------------------------------------------------------

def _raw_moves(game, d: L.MCDecision) -> list[dict]:
    """Every move a client can send at ``d``, as ``modes/mc.py`` hands it to the engine."""
    state, seat = game.state, d.seat
    if d.kind == "block":
        attackers = [a["attacker_id"] for a in state.minecraft_combat["attackers"]]
        mobs = L._own_mobs(state, seat)
        return [{"action_type": "MC_DECLARE_BLOCKERS", "blockers": [{"attacker_id": a, "blocker_id": m.id}]}
                for a in attackers for m in mobs] + [{"action_type": "MC_DECLARE_BLOCKERS", "blockers": []}]
    cells = [{"x": x, "y": y} for y in range(mc.GRID_SIZE) for x in range(mc.GRID_SIZE)
             if state.minecraft_grid[seat][y][x] is None]
    targets = [*state.zones["battlefield"].objects, *state.players]
    moves = []
    for oid in state.zones[f"hand_{seat}"].objects:
        play = {"action_type": "MC_PLAY_CARD", "card_id": oid}
        moves += [play, *({**play, "cell": c} for c in cells), *({**play, "target_id": t} for t in targets)]
    biomes = range(len(state.minecraft_biomes[seat]))
    mobs = L._own_mobs(state, seat)
    moves += [{"action_type": "MC_ASSIGN_WORKER", "worker_id": m.id, "biome_index": i}
              for m in mobs if "Worker" in m.characteristics.subtypes for i in biomes]
    for kind in ("mine", "explore"):
        moves += [{"action_type": "MC_AVATAR_ACTION", "kind": kind, "biome_index": i} for i in biomes]
    moves += [{"action_type": "MC_AVATAR_ACTION", "kind": "attack", "target_column": c}
              for c in (None, *range(mc.GRID_SIZE))]
    moves += [{"action_type": "MC_DECLARE_ATTACKERS", "attackers": [{"attacker_id": m.id, "target_column": c}]}
              for m in mobs for c in range(mc.GRID_SIZE)]
    return moves


def _engine(game, seat: str, raw: dict) -> tuple[bool, str]:
    """The engine call for ``raw`` (``mc.*`` as ``execute_action`` made it at the cut), declarations waiting
    for blocks."""
    kind = raw["action_type"]
    if kind == "MC_PLAY_CARD":
        return mc.play_card(game, seat, raw["card_id"], cell=raw.get("cell"), target_id=raw.get("target_id"))[:2]
    if kind == "MC_ASSIGN_WORKER":
        return mc.mine_biome(game, seat, raw["biome_index"], actor_id=raw["worker_id"])[:2]
    if kind == "MC_AVATAR_ACTION" and raw["kind"] == "mine":
        return mc.mine_biome(game, seat, raw["biome_index"], avatar=True)[:2]
    if kind == "MC_AVATAR_ACTION" and raw["kind"] == "explore":
        return mc.explore_biome(game, seat, raw["biome_index"])[:2]
    if kind == "MC_AVATAR_ACTION":
        return mc.avatar_attack(game, seat, target_column=raw["target_column"])[:2]
    if kind == "MC_DECLARE_ATTACKERS":
        return mc.declare_attackers(game, seat, raw["attackers"], auto_block=False)[:2]
    return mc.declare_blockers(game, seat, raw["blockers"])[:2]


def _as_engine_reads(game, action: L.MCAction) -> str:
    """The move's id as the engine reads it: a card that takes no cell ignores one."""
    card = game.state.objects.get(action.card or "")
    if action.kind == "play" and card and not card.characteristics.types & {CardType.MC_STRUCTURE, CardType.MC_BLOCK}:
        action = L.MCAction("play", action.seat, card=action.card, target=action.target)
    return action.id


# ---------------------------------------------------------------------------
# The property and the fuzz, over 20 seeded random-legal games
# ---------------------------------------------------------------------------

GAMES = [(4000 + i, DECKS[i % len(DECKS)], DECKS[(i + 5) % len(DECKS)]) for i in range(20)]


@pytest.mark.parametrize("seed, deck_a, deck_b", GAMES)
def test_every_offer_is_what_apply_does_and_no_accepted_move_is_missing(seed, deck_a, deck_b):
    game = deal(seed, deck_a, deck_b)
    rng = random.Random(seed)
    totals = dict(decisions=0, enabled=0, disabled=0, joined=0, raw=0, accepted_without_offer=0)
    while (d := L.decision(game)) is not None and game.state.turn_number <= MAX_TURNS:
        where = f"seed {seed} turn {d.turn} {d.kind} of {d.seat}"
        before = _digest(game)
        offers = L.legal_actions(game, d.seat)
        assert len({o.id for o in offers}) == len(offers), where
        enabled = [o for o in offers if o.disabled_reason is None]
        disabled = [o for o in offers if o.disabled_reason is not None]
        assert enabled, where

        # A refused offer changes nothing, so one fork holds every refusal and the raw moves after them.
        probe = fork(game)
        for offer in disabled:
            result = L.apply(probe, offer)
            assert (result.ok, result.reason) == (False, offer.disabled_reason), (where, offer.id)
        enabled_ids = {_as_engine_reads(game, o) for o in enabled}
        for raw in _raw_moves(game, d):
            totals["raw"] += 1
            if _as_engine_reads(game, L.from_request(d.seat, raw)) in enabled_ids:
                continue
            ok, message = _engine(probe, d.seat, raw)
            if ok:
                totals["accepted_without_offer"] += 1
            assert not ok, f"{where}: the engine took {raw} ({message}), which no enabled offer is"
        assert _digest(probe) == before, where

        for offer in enabled:
            copy = fork(game)
            result = L.apply(copy, offer)
            assert result.ok, (where, offer.id, result.reason)
            assert _digest(copy) != before, (where, offer.id)
        totals["joined"] += _check_joined(game, d, enabled, disabled, rng, before, where)

        totals["decisions"] += 1
        totals["enabled"] += len(enabled)
        totals["disabled"] += len(disabled)
        assert L.apply(game, rng.choice(enabled)).ok
    assert totals["decisions"] > 20 and totals["accepted_without_offer"] == 0
    print(f"\nseed {seed} ({deck_a} v {deck_b}): {totals}")


def _check_joined(game, d, enabled, disabled, rng, before, where) -> int:
    """A sampled whole declaration (or block answer) of enabled offers is taken whole; the same with a
    disabled offer in it is refused with that offer's reason and changes nothing. Returns how many sets
    were checked."""
    if d.kind == "main":
        kind, join = "declare", L.declaration
        names = lambda o: {o.attackers[0][0]}  # noqa: E731
    else:
        kind, join = "block", L.block_answer
        names = lambda o: set(o.blocks[0]) if o.blocks else set()  # noqa: E731
    picked, used = [], set()
    for offer in rng.sample(enabled, len(enabled)):
        if offer.kind == kind and names(offer) and not names(offer) & used:
            picked.append(offer)
            used |= names(offer)
    if len(picked) < 2:
        return 0
    copy = fork(game)
    result = L.apply(copy, join(picked))
    assert result.ok, (where, join(picked).id, result.reason)
    combat = copy.state.minecraft_combat
    if kind == "declare":
        assert [(a["attacker_id"], a["target_column"]) for a in combat["attackers"]] == \
            [o.attackers[0] for o in picked], where
    else:
        assert sorted(tuple(p.values()) for p in combat["blockers"]) == sorted(o.blocks[0] for o in picked), where
    bad = [o for o in disabled if o.kind == kind and names(o) and not names(o) & used]
    if not bad:
        return 1
    with_bad = picked[:1] + [rng.choice(bad)] + picked[1:]
    copy = fork(game)
    result = L.apply(copy, join(with_bad))
    assert (result.ok, result.reason) == (False, with_bad[1].disabled_reason), where
    assert _digest(copy) == before, where
    return 2


# ---------------------------------------------------------------------------
# The puzzle positions agree
# ---------------------------------------------------------------------------

def _loader_key(state, action: dict):
    kind = action["kind"]
    if kind == "play_card":
        target = P._ref_id(state, action["targets"][0]) if action["targets"] else None
        cell = P._cell(action["placement"]) if action["placement"] else None
        return ("play", action["source"], (cell["x"], cell["y"]) if cell else None, target)
    if kind == "assign_worker":
        return ("mine", action["source"], P._biome(action["placement"]))
    if kind == "avatar_action" and action["avatar"] == "attack":
        return ("avatar_attack", action["target_column"])
    if kind == "avatar_action":
        return ("mine" if action["avatar"] == "mine" else "explore", None, P._biome(action["placement"]))
    if kind == "declare_attackers":
        if len(action["attackers"]) != 1:
            return None
        (mob,) = action["attackers"]
        return ("declare", mob, action["columns"][mob])
    if kind == "declare_blockers":
        if len(action["blocks"]) > 1:
            return None
        return ("block", tuple((a, b) for b, a in action["blocks"].items()))
    return ("end",)


def _offer_key(offer: L.MCAction):
    if offer.kind == "play":
        return ("play", offer.card, offer.cell, offer.target)
    if offer.kind in ("mine", "explore"):
        return (offer.kind, offer.card, offer.biome)
    if offer.kind == "avatar_attack":
        return ("avatar_attack", offer.column)
    if offer.kind == "declare":
        return ("declare", *offer.attackers[0])
    if offer.kind == "block":
        return ("block", offer.blocks)
    return ("end",)


@pytest.mark.parametrize("position", P.load_positions(), ids=lambda p: p["id"])
def test_the_puzzle_positions_offer_what_the_loader_accepts(position):
    built = P.build(position)
    d = L.decision(built.game)
    assert (d.seat, d.kind) == (built.seat, "block" if built.decision == "block" else "main")

    loader = {_loader_key(built.game.state, a) for a in P.legal_now(built)} - {None}
    offered = {_offer_key(o) for o in L.legal_actions(built.game, built.seat) if o.disabled_reason is None}

    assert offered == loader


# ---------------------------------------------------------------------------
# The row's cases
# ---------------------------------------------------------------------------

def _seat(game):
    return game.state.active_player


def _card(game, seat, name, zone=ZoneType.HAND):
    card = MINECRAFT_CARDS[name]
    obj = game.create_object(name=card.name, owner_id=seat, zone=zone, characteristics=card.characteristics,
                             card_def=card)
    obj.controller = seat
    obj.state.summoning_sickness = False
    return obj


def _offers(game, seat, kind, **fields):
    return [o for o in L.legal_actions(game, seat)
            if o.kind == kind and all(getattr(o, k) == v for k, v in fields.items())]


def test_an_avatar_attack_is_offered_by_column_and_never_with_a_bare_target():
    game = deal(7, "builder", "raider")
    seat = _seat(game)

    attacks = _offers(game, seat, "avatar_attack")

    assert [(o.column, o.target, o.disabled_reason) for o in attacks] == [(0, None, None), (1, None, None),
                                                                            (2, None, None)]


def test_explore_on_a_level_3_biome_is_offered_disabled_with_the_engines_reason():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    game.state.minecraft_biomes[seat][0] = dict(mc.BIOME_UPGRADES["Old Growth Forest"], yields={"wood": 2})

    (explore,) = _offers(game, seat, "explore", biome=0)

    assert explore.disabled_reason == "Biome cannot be upgraded further"
    assert L.apply(fork(game), explore).reason == "Biome cannot be upgraded further"
    assert _offers(game, seat, "explore", biome=1)[0].disabled_reason is None


def test_a_block_after_the_days_discount_is_spent_is_offered_disabled():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    assert game.state.minecraft_day_phase == "day"
    first, second = _card(game, seat, "Cobblestone Wall"), _card(game, seat, "Cobblestone Wall")
    game.state.players[seat].mc_materials.update({m: 0 for m in mc.MATERIALS} | {"stone": 2})
    assert all(o.disabled_reason is None for o in _offers(game, seat, "play", card=second.id))

    assert L.apply(game, _offers(game, seat, "play", card=first.id)[0]).ok

    assert game.state.players[seat].mc_materials["stone"] == 1
    (offer,) = _offers(game, seat, "play", card=second.id)
    assert offer.disabled_reason == "Not enough materials"
    assert L.apply(fork(game), offer).reason == "Not enough materials"


def test_a_plays_enabled_targets_are_the_engines_target_choices_in_order():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    other = mc.opponent(game.state, seat)
    enemy, mine = _card(game, other, "Zombie", ZoneType.BATTLEFIELD), _card(game, seat, "Zombie", ZoneType.BATTLEFIELD)
    tnt, putrefy = _card(game, seat, "TNT Blast"), _card(game, seat, "Putrefy")
    game.state.players[seat].mc_materials.update({m: 5 for m in mc.MATERIALS})

    for card in (tnt, putrefy):
        offered = [o.target for o in _offers(game, seat, "play", card=card.id) if o.disabled_reason is None]
        assert offered == mc.target_choices(game.state, seat, card)
    assert {enemy.id, mine.id} <= set(o.target for o in _offers(game, seat, "play", card=putrefy.id))


def test_a_card_with_no_legal_target_is_one_disabled_offer_with_the_engines_reason():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    for oid in list(game.state.zones["battlefield"].objects):
        if CardType.MC_MOB in game.state.objects[oid].characteristics.types:
            game.state.zones["battlefield"].objects.remove(oid)
    putrefy = _card(game, seat, "Putrefy")
    game.state.players[seat].mc_materials.update({m: 5 for m in mc.MATERIALS})

    (offer,) = _offers(game, seat, "play", card=putrefy.id)

    assert offer.disabled_reason == mc.target_refusal(game.state, seat, putrefy, None) == "No legal target for Putrefy"
    assert L.apply(fork(game), offer).reason == offer.disabled_reason


def test_a_declaration_with_one_exhausted_mob_is_refused_whole_with_its_reason():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    ready, tired = _card(game, seat, "Zombie", ZoneType.BATTLEFIELD), _card(game, seat, "Iron Golem", ZoneType.BATTLEFIELD)
    tired.state.mc_exhausted = True
    go = _offers(game, seat, "declare", attackers=((ready.id, 1),))[0]
    (stop,) = _offers(game, seat, "declare", attackers=((tired.id, 0),))
    before = _digest(game)

    result = L.apply(game, L.declaration([go, stop]))

    assert stop.disabled_reason == "Iron Golem is exhausted"
    assert (result.ok, result.reason) == (False, "Iron Golem is exhausted")
    assert _digest(game) == before and not ready.state.tapped


def test_a_declarations_avatar_deaths_are_checked_after_the_combat_its_block_resolves():
    """``resolve_combat``'s rule on the ladder's and a fork's path: The Man From The Fog's attack trigger (2 to
    the defending avatar) takes the defender to 0 while the declaration waits for its block, unchecked; the
    block resolves the combat, which destroys the defender's only Bed, and the defender loses, with no
    respawn between."""
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    defender = game.state.players[mc.opponent(game.state, seat)]
    fog = _card(game, seat, "The Man From The Fog", ZoneType.BATTLEFIELD)
    bed = _card(game, defender.id, "Bed", ZoneType.BATTLEFIELD)
    grid = game.state.minecraft_grid[defender.id]
    for row in grid:
        row[:] = [None] * len(row)
    bed.state.mc_grid_x, bed.state.mc_grid_y = 0, 2
    grid[2][0] = bed.id
    defender.life = 2

    def deaths():
        return [e.type.name for e in game.state.event_log if e.type.name in ("MC_RESPAWN", "PLAYER_LOSES")]

    declared = L.apply(game, _offers(game, seat, "declare", attackers=((fog.id, 0),))[0])
    assert (declared.ok, declared.reason) == (True, "Awaiting blockers")
    assert (defender.life, defender.has_lost, deaths()) == (0, False, [])
    assert L.decision(game).kind == "block"

    blocked = L.apply(game, _offers(game, defender.id, "block", blocks=())[0])
    assert blocked.ok
    assert bed.zone != ZoneType.BATTLEFIELD
    assert defender.has_lost and deaths() == ["PLAYER_LOSES"]
    assert L.decision(game) is None


def test_a_haste_worker_is_offered_a_mine_the_turn_it_is_played():
    game = deal(7, "builder", "raider")
    seat = _seat(game)
    scout = _card(game, seat, "Alex's Scout")
    game.state.players[seat].mc_materials.update({"wood": 1})
    assert L.apply(game, _offers(game, seat, "play", card=scout.id)[0]).ok
    assert scout.state.summoning_sickness

    mines = _offers(game, seat, "mine", card=scout.id)

    assert [o.biome for o in mines if o.disabled_reason is None] == [0, 1, 2]
    assert L.apply(game, mines[0]).ok


def test_apply_end_steps_into_the_next_seats_turn_with_no_event_loop():
    game = deal(7, "builder", "raider")
    first = _seat(game)
    second = mc.opponent(game.state, first)
    hand = len(game.state.zones[f"hand_{second}"].objects)
    with pytest.raises(RuntimeError):
        asyncio.get_running_loop()

    result = L.apply(game, L.MCAction("end", first))

    assert result.ok
    assert L.decision(game) == L.MCDecision(second, "main", 2)
    assert len(game.state.zones[f"hand_{second}"].objects) == hand + 1
    assert [e.type.name for e in result.events][:2] == ["PHASE_END", "TURN_END"]
    assert L.legal_actions(game, first) == []


def test_a_request_round_trips_through_to_request_and_from_request():
    game = deal(7, "builder", "raider")
    seat = _seat(game)

    for offer in L.legal_actions(game, seat):
        assert L.from_request(seat, L.to_request(offer)).id == offer.id
