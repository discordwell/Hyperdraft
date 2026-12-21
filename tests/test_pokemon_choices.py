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
    BLASTOISE_EX,
    BOSS_ORDERS,
    CHARIZARD_EX,
    CHARMANDER,
    CHARMELEON,
    CHOICE_BELT,
    FIRE_ENERGY,
    LAPRAS,
    NEST_BALL,
    PIDGEY,
    POTION,
    RARE_CANDY,
    SQUIRTLE,
    SUPER_ROD,
    SWITCH,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
    make_fire_deck,
    make_water_deck,
)
from src.engine.game import Game
from src.engine.pokemon_legal_actions import apply_pokemon_action, legal_pokemon_actions
from src.engine.types import EventType, ZoneType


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


def test_the_person_chooses_the_opening_active_then_the_bench():
    game, p1, p2 = _new_game(seed=2)
    turns = game.turn_manager
    turns.opening_choice_seats = {p1}
    asked = []

    async def handler(pid, state):
        choice = state.pending_choice
        asked.append((pid, kind(choice), labels(choice), _in_play(game, p1) + _in_play(game, p2)))
        pick = [ids(choice)[1]] if kind(choice) == "opening_active" else []
        ok, reason, _events = game.submit_choice(choice.id, pid, pick)
        assert (ok, reason) == (True, "")

    turns.human_choice_handler = handler
    asyncio.run(turns.setup_game())

    names = lambda key: [game.state.objects[i].name for i in game.state.zones[f"{key}_{p1}"].objects]  # noqa: E731
    assert names("active_spot") == ["Pidgey"]
    assert names("bench") == []
    assert "Growlithe" in names("hand")
    assert asked == [
        (p1, "opening_active", ["Growlithe", "Pidgey"], []),
        (p1, "opening_bench", ["Growlithe"], []),
    ]
    assert game.state.pending_choice is None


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


def test_the_person_promotes_after_a_knockout():
    table = Table()
    lethal(table, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    pidgey = table.card(PIDGEY, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)

    table.game.combat_manager.check_knockouts()

    assert table.zone("active_spot") == []
    assert table.zone("bench") == [lapras.id, pidgey.id]
    choice = table.game.state.pending_choice
    assert (choice.player, kind(choice), ids(choice)) == (table.me, "promote", [lapras.id, pidgey.id])

    events = table.answer(table.me, [pidgey.id])

    assert table.zone("active_spot") == [pidgey.id]
    assert table.zone("bench") == [lapras.id]
    promoted = [e.payload.get("pokemon_id") for e in events if e.type == EventType.PKM_PROMOTE_ACTIVE]
    assert promoted == [pidgey.id]
    assert table.game.state.pending_choice is None


def test_a_bots_promotion_is_answered_before_the_persons_opens():
    table = Table()
    lethal(table, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    pidgey = table.card(PIDGEY, ZoneType.BENCH)
    lethal(table, CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    their_lapras = table.card(LAPRAS, ZoneType.BENCH, owner=table.them)
    their_pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)
    bot = table.bot(table.them)
    seen = []
    real_make_choice = bot.make_choice

    def make_choice(pid, choice, state):
        seen.append(("make_choice", pid, kind(choice)))
        return real_make_choice(pid, choice, state)

    def choose_promote(pid, state):
        seen.append(("choose_promote", pid, None))
        return their_pidgey.id

    bot.make_choice = make_choice
    bot.choose_promote = choose_promote

    table.game.combat_manager.check_knockouts()

    assert table.zone("active_spot", table.them) == [their_pidgey.id]
    assert table.zone("bench", table.them) == [their_lapras.id]
    assert table.zone("active_spot") == []
    assert table.zone("bench") == [lapras.id, pidgey.id]
    assert ("make_choice", table.them, "promote") in seen
    assert ("choose_promote", table.them, None) in seen
    choice = table.game.state.pending_choice
    assert (choice.player, kind(choice), ids(choice)) == (table.me, "promote", [lapras.id, pidgey.id])


def test_two_people_promote_one_after_the_other():
    """Two seats that are not bots (two Ultra agents) lose their Actives to one
    check: each is asked in turn, and neither choice is lost."""
    table = Table()
    lethal(table, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    pidgey = table.card(PIDGEY, ZoneType.BENCH)
    lethal(table, CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    their_lapras = table.card(LAPRAS, ZoneType.BENCH, owner=table.them)
    their_pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)

    table.game.combat_manager.check_knockouts()

    assert table.zone("active_spot") == [] and table.zone("active_spot", table.them) == []
    first = table.game.state.pending_choice
    assert kind(first) == "promote"
    picks = {table.me: pidgey.id, table.them: their_pidgey.id}
    table.answer(first.player, [picks[first.player]])

    second = table.game.state.pending_choice
    assert kind(second) == "promote"
    assert {first.player, second.player} == {table.me, table.them}
    table.answer(second.player, [picks[second.player]])

    assert table.zone("active_spot") == [pidgey.id]
    assert table.zone("active_spot", table.them) == [their_pidgey.id]
    assert table.zone("bench") == [lapras.id] and table.zone("bench", table.them) == [their_lapras.id]
    assert table.game.state.pending_choice is None


def test_a_promotion_owed_behind_a_persons_choice_keeps_its_events():
    """A bot's Active knocked out while a person's choice is open waits in
    ``promotions_owed``. Once the person answers, the bot's promotion is
    answered at once, and its PKM_PROMOTE_ACTIVE is among the turn's events.
    (No starter play knocks out an Active while a choice is open; the test
    forces it from inside the person's answer.)"""
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    table.card(PIDGEY, ZoneType.BENCH)
    switch = table.card(SWITCH, ZoneType.HAND)
    their_active = table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    table.card(LAPRAS, ZoneType.BENCH, owner=table.them)
    their_pidgey = table.card(PIDGEY, ZoneType.BENCH, owner=table.them)
    bot = table.bot(table.them)
    bot.choose_promote = lambda pid, state: their_pidgey.id
    actions = iter([{"action_type": "PKM_PLAY_ITEM", "card_id": switch.id}, {"action_type": "PKM_END_TURN"}])

    async def act(pid, state):
        return next(actions)

    async def answer(pid, state):
        their_active.state.damage_counters = CHARMANDER.hp // 10
        table.game.combat_manager.check_knockouts()
        table.answer(pid, [lapras.id])

    table.turns.human_action_handler = act
    table.turns.human_choice_handler = answer

    events = asyncio.run(table.turns._run_human_turn())

    assert table.zone("active_spot") == [lapras.id]
    assert table.zone("active_spot", table.them) == [their_pidgey.id]
    promoted = [e.payload.get("pokemon_id") for e in events if e.type == EventType.PKM_PROMOTE_ACTIVE]
    assert promoted == [their_pidgey.id]
    assert table.game.state.pending_choice is None


def test_no_promotion_once_the_last_prize_is_taken():
    table = Table()
    lethal(table, SQUIRTLE, ZoneType.ACTIVE_SPOT)
    lapras = table.card(LAPRAS, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    prizes = table.zone("prize_cards", table.them)
    del prizes[1:]
    table.game.state.players[table.them].prizes_remaining = 1

    table.game.combat_manager.check_knockouts()

    assert table.game.state.players[table.them].prizes_remaining == 0
    assert table.zone("active_spot") == []
    assert table.zone("bench") == [lapras.id]
    assert table.game.state.pending_choice is None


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


@pytest.mark.parametrize("answer", ["pidgey", "none"])
def test_nest_ball_asks_for_one_basic_by_name_or_none(answer):
    table, ball, (pidgey, lapras, _pidgey2, squirtle, _energy) = _nest_ball_table()
    library_before = list(table.zone("library"))

    table.play(ball)

    assert table.zone("bench") == []
    assert table.zone("library") == library_before
    choice = table.game.state.pending_choice
    assert kind(choice) == "nest_ball"
    assert ids(choice) == [pidgey.id, lapras.id, squirtle.id]
    assert (choice.min_choices, choice.max_choices) == (0, 1)
    assert choice.callback_data["heuristic_pick"] == [lapras.id]  # the card's own pick: the most HP

    table.answer(table.me, [pidgey.id] if answer == "pidgey" else [])

    if answer == "pidgey":
        assert table.zone("bench") == [pidgey.id]
        assert pidgey.id not in table.zone("library")
    else:
        assert table.zone("bench") == []
        assert table.zone("library") == library_before
    assert table.game.state.pending_choice is None


def test_ultra_ball_asks_the_two_discards_then_the_search():
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    ball = table.card(ULTRA_BALL, ZoneType.HAND)
    energy, potion, switch = (table.card(d, ZoneType.HAND) for d in (WATER_ENERGY, POTION, SWITCH))
    wartortle = table.card(WARTORTLE, ZoneType.LIBRARY)
    blastoise = table.card(BLASTOISE_EX, ZoneType.LIBRARY)

    table.play(ball)

    assert table.zone("hand") == [energy.id, potion.id, switch.id]
    discard = table.game.state.pending_choice
    assert kind(discard) == "ultra_ball_discard"
    assert discard.choice_type == "pkm_select"
    assert (discard.min_choices, discard.max_choices) == (2, 2)
    assert ids(discard) == [energy.id, potion.id, switch.id]

    table.answer(table.me, [switch.id, energy.id])

    assert table.zone("hand") == [potion.id]
    assert switch.id in table.zone("graveyard") and energy.id in table.zone("graveyard")
    search = table.game.state.pending_choice
    assert kind(search) == "ultra_ball_search"
    assert (search.min_choices, search.max_choices) == (0, 1)
    assert ids(search) == [wartortle.id, blastoise.id]

    table.answer(table.me, [wartortle.id])

    assert table.zone("hand") == [potion.id, wartortle.id]
    assert table.zone("library") == [blastoise.id]
    assert table.game.state.pending_choice is None


def test_ultra_ball_with_two_other_cards_asks_only_the_search():
    table = Table()
    table.card(SQUIRTLE, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    ball = table.card(ULTRA_BALL, ZoneType.HAND)
    energy, potion = (table.card(d, ZoneType.HAND) for d in (WATER_ENERGY, POTION))
    wartortle = table.card(WARTORTLE, ZoneType.LIBRARY)
    blastoise = table.card(BLASTOISE_EX, ZoneType.LIBRARY)

    table.play(ball)

    assert table.zone("hand") == []
    assert energy.id in table.zone("graveyard") and potion.id in table.zone("graveyard")
    assert table.zone("library") == [wartortle.id, blastoise.id]
    search = table.game.state.pending_choice
    assert kind(search) == "ultra_ball_search"
    assert ids(search) == [wartortle.id, blastoise.id]


def test_rare_candy_asks_which_pair():
    table = Table()
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    squirtle = table.card(SQUIRTLE, ZoneType.BENCH)
    charmander = table.card(CHARMANDER, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    table.card(BLASTOISE_EX, ZoneType.HAND)
    table.card(CHARIZARD_EX, ZoneType.HAND)
    # The Stage 1 cards are in the deck, so the pairs exist under either rule.
    table.card(WARTORTLE, ZoneType.LIBRARY)
    table.card(CHARMELEON, ZoneType.LIBRARY)

    table.play(candy)

    assert (squirtle.name, charmander.name) == ("Squirtle", "Charmander")
    choice = table.game.state.pending_choice
    assert kind(choice) == "rare_candy"
    assert labels(choice) == ["Squirtle → Blastoise ex", "Charmander → Charizard ex"]

    table.answer(table.me, [ids(choice)[1]])

    assert (squirtle.name, charmander.name) == ("Squirtle", "Charizard ex")
    assert table.names("hand") == ["Blastoise ex"]
    assert table.game.state.pending_choice is None


def test_super_rod_picks_up_to_three_from_the_discard():
    table = Table()
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    rod = table.card(SUPER_ROD, ZoneType.HAND)
    water1, water2, squirtle, blastoise = (
        table.card(d, ZoneType.GRAVEYARD) for d in (WATER_ENERGY, WATER_ENERGY, SQUIRTLE, BLASTOISE_EX))

    table.play(rod)

    assert table.zone("graveyard")[:4] == [water1.id, water2.id, squirtle.id, blastoise.id]
    choice = table.game.state.pending_choice
    assert kind(choice) == "super_rod"
    assert (choice.min_choices, choice.max_choices) == (0, 3)
    assert ids(choice) == [water1.id, water2.id, squirtle.id, blastoise.id]

    table.answer(table.me, [blastoise.id])

    assert table.zone("library") == [blastoise.id]
    assert [water1.id, water2.id, squirtle.id] == table.zone("graveyard")[:3]
    assert table.game.state.pending_choice is None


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


def test_rare_candy_reads_the_evolution_line_with_no_stage_1_left():
    """Rare Candy looked for a Stage 1 card in the game by name, and an
    evolution deletes the card it evolves with, so with no Wartortle left
    anywhere Rare Candy with Squirtle and Blastoise ex was refused."""
    table = Table()
    table.card(LAPRAS, ZoneType.ACTIVE_SPOT)
    squirtle = table.card(SQUIRTLE, ZoneType.BENCH)
    table.card(CHARMANDER, ZoneType.ACTIVE_SPOT, owner=table.them)
    candy = table.card(RARE_CANDY, ZoneType.HAND)
    table.card(BLASTOISE_EX, ZoneType.HAND)
    assert not [o for o in table.game.state.objects.values() if o.name == "Wartortle"]

    listed = [a for a in legal_pokemon_actions(table.game, table.me) if a["label"] == "Play Item Rare Candy"]
    ok, reason, _events = apply_pokemon_action(
        table.game, table.me, {"action_type": "PKM_PLAY_ITEM", "card_id": candy.id})

    assert squirtle.name == "Blastoise ex"
    assert candy.id not in table.zone("hand")
    assert (ok, reason) == (True, "")
    assert len(listed) == 1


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
@pytest.mark.parametrize("case", ["boss_orders", "potion", "nest_ball", "switch", "promote", "opening"])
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
