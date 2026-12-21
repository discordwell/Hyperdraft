"""The port's chance rule (HS-9 step 3): measured, and true in played games.

- The four sets in ``src/ai/hearthstone/port.py``, and ``ENGINES`` in ``features.py``, are what
  ``chance_census.measure`` measures now: a served card whose measured chance or engine changes fails here.
- Over four seeded games of the legacy bot (hard on both seats; a Vanilla pair, Riftclash, Stormrift and
  Frierenrift), every action that read the state's RNG or emitted a DRAW (a spy on ``state._rng`` and the
  events) was marked chance by ``legal``. Every action marked chance that was deterministic in each of 8
  reseeded worlds (``fork_for_seat``: the same view after it, no RNG read, no draw) is listed with -s, and is
  one the rule marks for its board (an opposing Secret that did not fire, a ``CHANCE_BOARD``, ``CHANCE_SELF``
  or ``CHANCE_ON_PLAY`` card or, in Riftclash, a frozen minion whose trigger the action did not meet) or a
  ``CHANCE_PLAYS`` card whose random pick or draw did not happen here.
"""
from __future__ import annotations

import random
from collections import Counter

import pytest

import src.ai.hearthstone_adapter as adapter_module
from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Decision
from src.ai.hearthstone import port as hs_port
from src.ai.hearthstone.features import ENGINES
from src.ai.hearthstone.port import (CHANCE_BOARD, CHANCE_FROZEN, CHANCE_ON_PLAY, CHANCE_PLAYS, CHANCE_SELF, PORT,
                                    run_sync)
from src.ai.hearthstone.registry import deal
from tests.ai.hearthstone.chance_census import CountingRandom, measure

GAMES = (("Hunter", "Warlock", 31), ("Riftclash Pyromancer", "Riftclash Cryomancer", 32),
         ("Stormrift Pyromancer", "Stormrift Cryomancer", 33), ("Frierenrift Frieren", "Frierenrift Macht", 34))
RESEEDS = 8
HALF_TURNS = 40


def test_the_ports_sets_are_the_measured_ones():
    measured = measure()
    assert measured["unplayed"] == {}
    assert measured["plays"] == CHANCE_PLAYS
    assert measured["board"] == CHANCE_BOARD
    assert measured["self"] == CHANCE_SELF
    assert measured["on_play"] == CHANCE_ON_PLAY
    assert measured["frozen"] == CHANCE_FROZEN
    assert measured["engines"] == ENGINES


def _deterministic(game, seat, action) -> bool:
    """The same view after ``action`` in each of ``RESEEDS`` worlds, with no RNG read and no draw."""
    views = set()
    for seed in range(RESEEDS):
        world = fork_for_seat(game, seat, PORT, random.Random(seed))
        spy = CountingRandom()
        spy.setstate(world.state._rng.getstate())
        world.state._rng = spy
        result = PORT.apply(world, action)
        assert result.ok, (action.id, result.reason)
        if spy.calls or "DRAW" in result.events:
            return False
        views.add(PORT.view(world, seat).facts)
    return len(views) == 1


class _Watch:
    """Runs each engine call the legacy bot makes as the listed action it is, and records what it did."""

    def __init__(self):
        self.rows = []

    def listed(self, game, seat, kind, source, targets=(), choice=None):
        targets = tuple(t for t in targets if t)
        for action in PORT.legal(game, Decision(seat, "main")):
            if (action.disabled_reason is None and action.kind == kind and action.source == source
                    and action.targets == targets and action.modes == (() if choice is None else (choice,))):
                return action
        return None

    def run(self, game, seat, action, call):
        if action is None:  # a move the rule refuses: it changes nothing
            return call()
        reason = self._reason(game, seat, action)
        quiet = action.chance and _deterministic(game, seat, action)
        spy = CountingRandom()
        spy.setstate(game.state._rng.getstate())
        game.state._rng = spy
        before = len(game.state.event_log)
        out = call()
        drew = any(e.type.name == "DRAW" for e in game.state.event_log[before:])
        self.rows.append({"id": action.id, "label": action.label, "kind": action.kind, "chance": action.chance,
                          "random": bool(spy.calls) or drew, "quiet": quiet, "reason": reason})
        return out

    @staticmethod
    def _reason(game, seat, action):
        board = hs_port.battlefield(game)
        if any(hs_port._is(o, hs_port.CardType.SECRET) and o.controller != seat for o in board):
            return "an opposing Secret"
        if any(o.name in CHANCE_BOARD for o in board):
            return "a CHANCE_BOARD card in play"
        if action.kind in ("play_card", "hero_power") and any(o.name in CHANCE_ON_PLAY or o.name in CHANCE_SELF
                                                              for o in board):
            return "a CHANCE_ON_PLAY or CHANCE_SELF card in play"
        named = [game.state.objects.get(i) for i in (action.source, *action.targets)]
        if action.kind == "attack" and any(o is not None and o.name in CHANCE_SELF for o in named):
            return "an attack naming a CHANCE_SELF card"
        if hs_port.variant_of(game) in CHANCE_FROZEN and any(o.state.frozen for o in board):
            return "a frozen minion in Riftclash"
        if action.kind == "end_turn":
            return "end of turn"
        source = game.state.objects.get(action.source)
        return f"{source.name} in CHANCE_PLAYS" if source is not None and source.name in CHANCE_PLAYS else "none"


def _play(seed, deck_a, deck_b, watch, monkeypatch):
    from src.ai.hearthstone_adapter import HearthstoneAIAdapter

    game = deal(seed, deck_a, deck_b)
    PORT.start(game)
    real = {"play": adapter_module.play_card, "power": adapter_module.use_hero_power, "attack": adapter_module.attack}

    def play(g, pid, card_id, targets=(), choice=None, slot=None):
        action = watch.listed(g, pid, "play_card", card_id, tuple(targets or ()), choice)
        return watch.run(g, pid, action, lambda: real["play"](g, pid, card_id, targets, choice, slot))

    def power(g, pid, target_id=None):
        action = watch.listed(g, pid, "hero_power", g.state.players[pid].hero_power_id, (target_id,))
        return watch.run(g, pid, action, lambda: real["power"](g, pid, target_id))

    def attack(g, pid, attacker_id, target_id):
        action = watch.listed(g, pid, "attack", attacker_id, (target_id,))
        return watch.run(g, pid, action, lambda: real["attack"](g, pid, attacker_id, target_id))

    attune = game.attune_card

    async def attune_card(pid, card_id):
        action = watch.listed(game, pid, "attune_card", card_id)
        return watch.run(game, pid, action, lambda: run_sync(attune(pid, card_id)))

    monkeypatch.setattr(adapter_module, "play_card", play)
    monkeypatch.setattr(adapter_module, "use_hero_power", power)
    monkeypatch.setattr(adapter_module, "attack", attack)
    game.attune_card = attune_card
    bots = {pid: HearthstoneAIAdapter(difficulty="hard") for pid in game.state.players}
    random.seed(seed)
    for _ in range(HALF_TURNS):
        d = PORT.decision(game)
        if d is None:
            break
        run_sync(bots[d.seat].take_turn(d.seat, game.state, game))
        game.turn_manager.check_state_based_actions()
        if PORT.decision(game) is None:
            break
        end = next(a for a in PORT.legal(game, d) if a.kind == "end_turn")
        watch.run(game, d.seat, end, lambda: PORT.apply(game, end))
    return game


@pytest.fixture(scope="module")
def watched():
    watch = _Watch()
    with pytest.MonkeyPatch.context() as mp:
        for deck_a, deck_b, seed in GAMES:
            _play(seed, deck_a, deck_b, watch, mp)
    return watch.rows


def test_every_action_that_drew_or_read_the_rng_was_marked_chance(watched):
    assert len(watched) > 200
    missed = [(r["id"], r["label"]) for r in watched if r["random"] and not r["chance"]]
    assert missed == []
    kinds = Counter(r["kind"] for r in watched)
    assert kinds["play_card"] and kinds["attack"] and kinds["end_turn"] and kinds["attune_card"], kinds


def test_a_chance_action_deterministic_in_every_world_is_one_the_board_marks(watched):
    quiet = [r for r in watched if r["quiet"]]
    reasons = Counter(r["reason"] for r in quiet)
    print(f"\n{len(quiet)} of {sum(r['chance'] for r in watched)} chance actions were deterministic in "
          f"{RESEEDS} worlds, by the rule's reason: {dict(reasons)}")
    for row in quiet:
        print(f"  {row['kind']:<10} {row['label']:<60} {row['reason']}")
    assert reasons["none"] == 0 and reasons["end of turn"] == 0, reasons
