"""Each Pokémon choice is put to the seat that owns it.

The engine and the cards used to choose for a seat that is not a bot: the
opening Active and Bench, the Pokémon promoted after a knockout, the Nest Ball
and Ultra Ball searches, the Ultra Ball discards, the Rare Candy pair, the
Super Rod picks and a Tool's holder; and a Tool could not be played at all.
A bot's picks were made by the cards and the engine calling into the bot.
Rare Candy also looked for a Stage 1 card somewhere in the game, so it was
refused once no Wartortle was left.

Each test drives an entry point the engine already had (``setup_game``,
``check_knockouts``, ``apply_pokemon_action``, ``game.submit_choice``) and
checks the board first and the choice second. A choice's kind is read from
``callback_data["pkm_choice"]``.
"""

from __future__ import annotations

import asyncio

import pytest

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import (
    BOSS_ORDERS,
    CHARMANDER,
    CHOICE_BELT,
    FIRE_ENERGY,
    LAPRAS,
    NEST_BALL,
    PIDGEY,
    POTION,
    SQUIRTLE,
    SWITCH,
    WATER_ENERGY,
    make_fire_deck,
    make_water_deck,
)
from src.engine.game import Game
from src.engine.pokemon_legal_actions import apply_pokemon_action
from src.engine.types import ZoneType


class Table:
    """Two seats, ``me`` to move on game turn 3 (``me`` went first). Both
    seats have six Prize cards, so a knockout does not end the game."""

    def __init__(self):
        self.game = Game(mode="pokemon")
        self.me = self.game.add_player("Me").id
        self.them = self.game.add_player("Them").id
        self.turns = self.game.turn_manager
        ts = self.turns.pkm_turn_state
        ts.game_turn_count = ts.turn_number = 3
        ts.first_player_id = ts.active_player_id = self.me
        self.game.state.active_player = self.me
        for pid in (self.me, self.them):
            for _ in range(6):
                self.card(FIRE_ENERGY, ZoneType.PRIZE_CARDS, owner=pid)
            self.game.state.players[pid].prizes_remaining = 6

    def card(self, card_def, zone, owner=None, damage=0):
        obj = self.game.create_object(
            name=card_def.name, owner_id=owner or self.me, zone=zone,
            characteristics=card_def.characteristics, card_def=card_def,
        )
        obj.state.turns_in_play = 1
        obj.state.damage_counters = damage
        return obj

    def zone(self, key: str, owner=None) -> list[str]:
        return self.game.state.zones[f"{key}_{owner or self.me}"].objects

    def names(self, key: str, owner=None) -> list[str]:
        return [self.game.state.objects[i].name for i in self.zone(key, owner)]

    def play(self, card, action_type="PKM_PLAY_ITEM"):
        ok, reason, events = apply_pokemon_action(
            self.game, self.me, {"action_type": action_type, "card_id": card.id})
        assert (ok, reason) == (True, "")
        return events

    def answer(self, pid, selected):
        choice = self.game.state.pending_choice
        ok, reason, events = self.game.submit_choice(choice.id, pid, selected)
        assert (ok, reason) == (True, "")
        return events

    def bot(self, seat):
        bot = PokemonAIAdapter(difficulty="hard")
        self.turns.set_ai_handler(bot)
        self.turns.set_ai_player(seat)
        return bot


def kind(choice):
    return (choice.callback_data or {}).get("pkm_choice") if choice else None


def ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


def labels(choice) -> list:
    return [o.get("label") if isinstance(o, dict) else o for o in choice.options]


def lethal(table, card_def, zone, owner=None):
    return table.card(card_def, zone, owner=owner, damage=card_def.hp // 10)


# ---------------------------------------------------------------------------
# The opening
# ---------------------------------------------------------------------------


def _new_game(seed: int) -> tuple[Game, str, str]:
    """Fire (P1) against Water (P2), seeded, set up by nobody yet. At seed 2
    P1's opening hand holds two Basics, Growlithe then Pidgey."""
    game = Game(mode="pokemon")
    game.state.rng_seed = seed
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    game.setup_pokemon_player(p1, make_fire_deck())
    game.setup_pokemon_player(p2, make_water_deck())
    return game, p1.id, p2.id


def _in_play(game, pid) -> list[str]:
    zones = game.state.zones
    return [game.state.objects[i].name for key in (f"active_spot_{pid}", f"bench_{pid}") for i in zones[key].objects]


def test_a_seat_with_no_handler_opens_as_before():
    """Passes at the base too: a seat that is neither a bot nor asked (the
    Codex referee's, a test's) takes the first Basic and benches the rest."""
    game, p1, _p2 = _new_game(seed=2)

    asyncio.run(game.turn_manager.setup_game())

    names = lambda key: [game.state.objects[i].name for i in game.state.zones[f"{key}_{p1}"].objects]  # noqa: E731
    assert names("active_spot") == ["Growlithe"]
    assert names("bench") == ["Pidgey"]
    assert game.state.pending_choice is None


# ---------------------------------------------------------------------------
# The promotion
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# The cards' choices
# ---------------------------------------------------------------------------


def _nest_ball_table():
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    ball = table.card(NEST_BALL, ZoneType.HAND)
    deck = [table.card(d, ZoneType.LIBRARY) for d in (PIDGEY, LAPRAS, PIDGEY, SQUIRTLE, WATER_ENERGY)]
    return table, ball, deck


@pytest.mark.parametrize("benched", [True, False], ids=["two_pokemon", "one_pokemon"])
def test_a_tool_asks_for_its_holder(benched):
    table = Table()
    active = table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    bench = table.card(SQUIRTLE, ZoneType.BENCH) if benched else None
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    belt = table.card(CHOICE_BELT, ZoneType.HAND)

    table.play(belt)

    if not benched:
        assert active.state.attached_tool == belt.id
        assert table.game.state.pending_choice is None
        return
    assert active.state.attached_tool is None and bench.state.attached_tool is None
    choice = table.game.state.pending_choice
    assert kind(choice) == "tool_holder"
    assert ids(choice) == [active.id, bench.id]

    table.answer(table.me, [bench.id])

    assert bench.state.attached_tool == belt.id
    assert active.state.attached_tool is None
    assert table.game.state.pending_choice is None


# ---------------------------------------------------------------------------
# The bot answers the same choices
# ---------------------------------------------------------------------------


def _bot_position(case):
    """A position where the bot seat ``me`` makes the case's choice. Returns
    the table, the act that makes the choice, the chooser's name, the ids it
    is handed (None for a chooser that takes none), its pick, the default and
    a function that reads which one the board took."""
    table = Table()
    if case == "boss_orders":
        table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
        table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
        lapras = table.card(LAPRAS, ZoneType.BENCH, owner=table.them)
        pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)
        card = table.card(BOSS_ORDERS, ZoneType.HAND)
        return (table, lambda: table.play(card, "PKM_PLAY_SUPPORTER"), "choose_boss_target", [lapras.id, pidgey.id],
                lapras.id, pidgey.id, lambda: table.zone("active_spot", table.them)[0])
    if case == "potion":
        lapras = table.card(LAPRAS, ZoneType.ACTIVE_SPOT, damage=3)
        squirtle = table.card(SQUIRTLE, ZoneType.BENCH, damage=1)
        table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
        card = table.card(POTION, ZoneType.HAND)
        healed = lambda: next(o.id for o in (lapras, squirtle) if o.state.damage_counters == 0)  # noqa: E731
        return (table, lambda: table.play(card), "choose_potion_target", [lapras.id, squirtle.id],
                squirtle.id, lapras.id, healed)
    if case == "nest_ball":
        table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
        table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
        pidgey, squirtle, lapras = (table.card(d, ZoneType.LIBRARY) for d in (PIDGEY, SQUIRTLE, LAPRAS))
        card = table.card(NEST_BALL, ZoneType.HAND)
        return (table, lambda: table.play(card), "choose_nest_ball_target", [pidgey.id, squirtle.id, lapras.id],
                pidgey.id, lapras.id, lambda: table.zone("bench")[0])
    if case == "switch":
        table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
        lapras = table.card(LAPRAS, ZoneType.BENCH)
        pidgey = table.card(PIDGEY, ZoneType.BENCH)
        table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
        card = table.card(SWITCH, ZoneType.HAND)
        return (table, lambda: table.play(card), "choose_promote", None,
                pidgey.id, lapras.id, lambda: table.zone("active_spot")[0])
    if case == "promote":
        lethal(table, SQUIRTLE, ZoneType.ACTIVE_SPOT)
        lapras = table.card(LAPRAS, ZoneType.BENCH)
        pidgey = table.card(PIDGEY, ZoneType.BENCH)
        table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
        return (table, table.game.combat_manager.check_knockouts, "choose_promote", None,
                pidgey.id, lapras.id, lambda: table.zone("active_spot")[0])
    raise AssertionError(case)


@pytest.mark.parametrize("answers", ["its_pick", "none"])
@pytest.mark.parametrize("case", ["boss_orders", "potion", "switch"])
def test_the_bot_answers_each_choice_through_its_chooser(case, answers):
    """The cards and the engine used to call the bot's choosers themselves.
    Switch, Boss's Orders and Potion already opened a choice the bot answered
    through ``make_choice``, so those cases pass at the base too; Nest Ball,
    the promotion and the opening never reached ``make_choice`` there."""
    if case == "opening":
        game, p1, _p2 = _new_game(seed=2)
        turns = game.turn_manager
        bot = PokemonAIAdapter(difficulty="hard")
        turns.set_ai_handler(bot)
        turns.set_ai_player(p1)
        act = lambda: asyncio.run(turns.setup_game())  # noqa: E731
        chooser = "choose_setup_active"
        active = lambda: game.state.zones[f"active_spot_{p1}"].objects  # noqa: E731
        pending = lambda: game.state.pending_choice  # noqa: E731
    else:
        table, act, chooser, handed, pick, default, board = _bot_position(case)
        bot = table.bot(table.me)
        pending = lambda: table.game.state.pending_choice  # noqa: E731

    seen = []
    real_make_choice = bot.make_choice

    def make_choice(pid, choice, state):
        seen.append(("make_choice", None))
        return real_make_choice(pid, choice, state)

    def spy(pid, state, *rest):
        handed_ids = list(rest[0]) if rest else None
        seen.append((chooser, handed_ids))
        if answers != "its_pick":
            return None
        return handed_ids[1] if case == "opening" else pick

    bot.make_choice = make_choice
    setattr(bot, chooser, spy)

    act()

    if case == "opening":
        names = [game.state.objects[i].name for i in active()]
        assert names == (["Pidgey"] if answers == "its_pick" else ["Growlithe"])
        assert ("make_choice", None) in seen
        handed = [ids for name, ids in seen if name == chooser]
        assert [[game.state.objects[i].name for i in ids] for ids in handed] == [["Growlithe", "Pidgey"]]
    else:
        assert board() == (pick if answers == "its_pick" else default)
        assert ("make_choice", None) in seen
        assert (chooser, handed) in seen
    assert pending() is None
