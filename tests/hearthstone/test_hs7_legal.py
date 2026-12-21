"""The legal list is the rule: it lists exactly the moves the refusal checks take.

Over the puzzle positions and the decision points of four seeded legacy games
(two Vanilla, one Riftclash, one Frierenrift; each bot turn's start, up to
``HALF_TURNS`` half-turns), every listed action, applied to a fork of the game,
is taken (by ``play_card``, ``use_hero_power`` or ``attack``, as
``apply_hearthstone_action`` takes it; ending the turn and attuning are not
forked), and for each hand card every combination of target (each object on
the battlefield, or none), option (each, or none) and place (each, or none) is
listed exactly when ``play_refusal`` accepts it; likewise each Hero Power
target. A minion's place None is the right end, the same move as its last place.
"""

from __future__ import annotations

import asyncio
import random

from src.ai.core.fork import fork
from src.ai.hearthstone_adapter import HearthstoneAIAdapter
from src.engine.game import Game
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from src.engine.hearthstone_play import attack, hero_power_refusal, minion_count, play_card, play_refusal, use_hero_power
from src.engine.hearthstone_targets import spec_of
from src.engine.types import CardType

from tests.ai.hearthstone import puzzle_setup
from tests.time_bounds import Meter

HALF_TURNS = 14
LIMIT_S = 30  # HS-7's brief, on the reference machine
TAKE = {"HS_PLAY_CARD", "HS_HERO_POWER", "HS_ATTACK"}
GAMES = (("vanilla", "Mage", "Warrior", 31), ("vanilla", "Druid", "Rogue", 32),
         ("riftclash", "Pyromancer", "Cryomancer", 33), ("frierenrift", "Frieren", "Macht", 34))


class Counts:
    def __init__(self):
        self.points = self.listed = self.combinations = 0


def _check(game, player_id: str, counts: Counts) -> None:
    """Both halves of the property at one decision point."""
    state = game.state
    actions = legal_hearthstone_actions(game, player_id)
    counts.points += 1
    counts.listed += len(actions)

    # (a) Every listed move is taken, on a fork, by the function apply_hearthstone_action calls.
    for action in actions:
        payload = action["payload"]
        copy = fork(game) if action["type"] in TAKE else None
        if action["type"] == "HS_PLAY_CARD":
            answer = play_card(copy, player_id, payload["card_id"], payload["targets"],
                               payload.get("choice"), payload.get("slot"))
        elif action["type"] == "HS_HERO_POWER":
            answer = use_hero_power(copy, player_id, payload.get("target_id"))
        elif action["type"] == "HS_ATTACK":
            answer = attack(copy, player_id, payload["attacker_id"], payload["target_id"])
        else:
            continue
        assert answer.ok, (action["label"], answer.reason)

    # (b) The listed plays are exactly the accepted combinations.
    listed = {(a["payload"]["card_id"], tuple(a["payload"]["targets"]), a["payload"].get("choice"),
               a["payload"].get("slot")) for a in actions if a["type"] == "HS_PLAY_CARD"}
    on_board = [()] + [(oid,) for oid in state.zones["battlefield"].objects]
    places = minion_count(game, player_id) + 1
    for card_id in state.zones[f"hand_{player_id}"].objects:
        card = state.objects[card_id]
        spec = spec_of(card)
        minion = CardType.MINION in card.characteristics.types
        for choice in [None, *range(len(spec.options) if spec else 0)]:
            for targets in on_board:
                for slot in [None, *range(places + 1)]:
                    counts.combinations += 1
                    accepted = play_refusal(game, player_id, card_id, targets, choice, slot) is None
                    as_listed = places - 1 if (minion and slot is None) else slot
                    assert accepted == ((card_id, targets, choice, as_listed) in listed), (
                        card.name, targets, choice, slot, accepted)

    powers = {a["payload"].get("target_id") for a in actions if a["type"] == "HS_HERO_POWER"}
    for target in [None, *state.zones["battlefield"].objects]:
        counts.combinations += 1
        assert (hero_power_refusal(game, player_id, target) is None) == (target in powers), target


# The forks a game's bots keep, outside the game: a fork must not carry the earlier ones.
_POINTS: list = []


class _RecordingBot(HearthstoneAIAdapter):
    """The legacy hard bot, keeping a fork of the game at the start of each of its turns."""

    def __init__(self):
        super().__init__(difficulty="hard")

    async def take_turn(self, player_id, game_state, game):
        _POINTS.append((fork(game), player_id))
        return await super().take_turn(player_id, game_state, game)


async def _play(variant: str, first: str, second: str, seed: int, meter: Meter) -> None:
    with meter.part():
        heroes, powers, decks, install = puzzle_setup._variant(variant)
        random.seed(seed)
        game = Game(mode="hearthstone")
        game.state.rng_seed = seed
        p1, p2 = game.add_player("P1", life=30), game.add_player("P2", life=30)
        for player, name in ((p1, first), (p2, second)):
            game.setup_hearthstone_player(player, heroes[name], powers[name])
            for card in decks[name]:
                game.add_card_to_library(player.id, card)
            game.shuffle_library(player.id)
        if install is not None:
            install(game)
        game.turn_manager.hearthstone_ai_handler = _RecordingBot()
        game.turn_manager.ai_players = {p1.id, p2.id}
        game.get_mulligan_decision = lambda pid, hand, count: True
        await game.start_game()
    for _ in range(HALF_TURNS):
        if game.is_game_over():
            break
        with meter.part():
            await game.turn_manager.run_turn()


def test_the_legal_list_lists_exactly_the_moves_the_rule_takes():
    meter, counts = Meter(), Counts()
    for position in puzzle_setup.load_positions():
        with meter.part():
            built = puzzle_setup.build(position)
            _check(built.game, built.seat, counts)
    for variant, first, second, seed in GAMES:
        _POINTS.clear()
        asyncio.run(_play(variant, first, second, seed, meter))
        for game, player_id in list(_POINTS):
            with meter.part():
                _check(game, player_id, counts)
    _POINTS.clear()
    print(f"\n{counts.points} decision points, {counts.listed} actions listed, "
          f"{counts.combinations} combinations checked, {meter.cpu_ms / 1000:.1f} s of CPU here, "
          f"{meter.reference_ms / 1000:.1f} s on the reference machine")
    assert counts.points >= 15 + 4 * 6
    assert meter.reference_ms < LIMIT_S * 1000, (meter.cpu_ms, meter.reference_ms)
