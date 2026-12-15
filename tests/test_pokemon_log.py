"""The Pokémon game log, written from the engine's events for both seats.

The server used to write only the person's own lines, composed from the
request before the engine acted ("Growlithe attacked with Flare for 30!"):
the bot's whole turn wrote nothing, a person's answer to a choice (a Nest Ball
target, a promotion) wrote nothing, a knockout was read from the board only
after the person's own attack, and only the person's turns had a turn line.
Now ``PokemonModeAdapter.log_line`` writes one line per engine event, for
either seat, stamped with the acting seat and the turn the event belongs to.

Every test drives a real session made by the match route (seeded) and reads
``get_client_state(person).game_log``. The template tests append events built
to the engine's event contract (the PKM-5 and PKM-6 briefs) to the session's
``state.event_log``; the end-to-end tests play moves, script the bot's turn
and answer choices through the ``submit_choice`` route. The strict xfails need
events only PKM-5 puts into the event log.
"""

from __future__ import annotations

import asyncio

import pytest

from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import (
    ARTAZON,
    BLASTOISE_EX,
    CHARIZARD_EX,
    CHARMANDER,
    CHOICE_BELT,
    FIRE_ENERGY,
    GROWLITHE,
    KIRLIA,
    LAPRAS,
    NEST_BALL,
    PIDGEY,
    PIKACHU,
    POTION,
    PROFESSOR_RESEARCH,
    RARE_CANDY,
    SQUIRTLE,
    SUPER_ROD,
    SWITCH,
    ULTRA_BALL,
    WARTORTLE,
    WATER_ENERGY,
)
from src.engine.pokemon_legal_actions import apply_pokemon_action
from src.engine.types import Event, EventStatus, EventType, ZoneType
from src.server.models import PlayerActionRequest, SubmitChoiceRequest
from src.server.routes.match import submit_choice
from src.server.session import session_manager
import tests.server.test_mode_loop as mode_loop
from tests.server.test_mode_loop import new_match, wait_for_human_turn

# The names the server gives a seat (PLAN section 3.2 rule 7 counts a line's
# words with each).
SEAT_NAMES = ("Human", "AI Opponent", "Claude Ultra A")
TURN = 41  # the turn the template tests stamp, far from the real game's


def _pkm5(kind: str):
    return pytest.mark.xfail(raises=AssertionError, strict=True,
                             reason=f"PKM-5 puts {kind} in the game's event log (wave 5)")


def _words(text: str) -> int:
    """Words that contain a letter (PLAN section 3.2 rule 7 allows 8)."""
    return sum(1 for word in text.split() if any(ch.isalpha() for ch in word))


async def _play(session):
    await session.start_game()
    await session.run_until_human_input()


async def _until(check, timeout: float = 5.0) -> bool:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while not check():
        if loop.time() > deadline:
            return False
        await asyncio.sleep(0.005)
    return True


class Table:
    """A served match waiting on the person's move, past the opening turns."""

    def __init__(self, session, human, bot, task):
        self.session, self.human, self.bot, self.task = session, human, bot, task
        self.game = session.game
        self.state = session.game.state

    def zone(self, pid, key) -> list[str]:
        return self.state.zones[f"{key}_{pid}"].objects

    def clear(self, pid, *keys):
        for key in keys:
            zone = self.state.zones[f"{key}_{pid}"]
            for obj_id in list(zone.objects):
                zone.objects.remove(obj_id)
                self.state.objects.pop(obj_id, None)

    def put(self, pid, card_def, zone, damage=0, water=0):
        obj = self.game.create_object(name=card_def.name, owner_id=pid, zone=zone,
                                      characteristics=card_def.characteristics, card_def=card_def)
        obj.state.turns_in_play = 1
        obj.state.damage_counters = damage
        for _ in range(water):
            energy = self.game.create_object(name=WATER_ENERGY.name, owner_id=pid, zone=ZoneType.BATTLEFIELD,
                                             characteristics=WATER_ENERGY.characteristics, card_def=WATER_ENERGY)
            obj.state.attached_energy.append(energy.id)
        return obj

    def log(self) -> list:
        return self.session.get_client_state(self.human).game_log

    def drain(self, *events) -> list:
        """The lines the person's next state adds for ``events``, appended to the event log."""
        before = len(self.session._game_log)
        self.state.event_log.extend(events)
        log = self.log()
        added = len(self.session._game_log) - before
        return log[len(log) - added:] if added else []

    def asked_for_move(self, turn=None) -> bool:
        action = self.session._pending_action_future
        return (action is not None and not action.done() and self.session._pending_player_id == self.human
                and (turn is None or self.game.turn_manager.turn_number == turn))

    def waits_on_choice(self) -> bool:
        choice = self.session._pending_choice_future
        return choice is not None and not choice.done() and self.session._pending_choice_player_id == self.human

    async def move(self, action_type, **fields):
        return await self.session.handle_action(
            PlayerActionRequest(action_type=action_type, player_id=self.human, **fields))

    async def answer(self, selected):
        assert await _until(self.waits_on_choice)
        choice = self.state.pending_choice
        response = await submit_choice(self.session.id, SubmitChoiceRequest(
            choice_id=choice.id, player_id=self.human, selected=selected))
        assert response.success, response.message

    def close(self):
        self.task.cancel()
        session_manager.sessions.pop(self.session.id, None)


async def _table(past_opening: bool = True) -> Table:
    session, human, bot = await new_match("pokemon")
    task = asyncio.ensure_future(_play(session))
    await wait_for_human_turn(session, human, task)
    table = Table(session, human, bot, task)
    if past_opening:
        session.game.turn_manager.pkm_turn_state.game_turn_count = 3
    table.log()  # the lines so far, as a client loading the table sees them
    return table


def _on_table(test, past_opening: bool = True):
    """Run ``test(table)`` on a fresh table, closed after."""
    async def run():
        table = await _table(past_opening)
        try:
            await test(table)
        finally:
            table.close()
    asyncio.run(run())


def _scripted_bot(monkeypatch) -> list[dict]:
    """The bot's turn makes the moves put in the returned list, in order."""
    moves: list[dict] = []

    async def take_turn(self, player_id, state, game):
        events = []
        for move in moves:
            events.extend(apply_pokemon_action(game, player_id, move)[2])
        return events

    monkeypatch.setattr(PokemonAIAdapter, "take_turn", take_turn)
    return moves


def _ev(kind: EventType, **payload) -> Event:
    return Event(type=kind, payload=payload)


def _turn_start(seat, number=TURN) -> Event:
    return _ev(EventType.TURN_START, player=seat, turn_number=number)


def _of(lines, event_type, card_id=None) -> list:
    return [line for line in lines
            if line.event_type == event_type and (card_id is None or (line.card_ids or [None])[0] == card_id)]


# ---------------------------------------------------------------------------
# The templates: one event built to the contract, its line
# ---------------------------------------------------------------------------
#
# A row builds its event on the table for a seat name and gives what its line
# must be: (events, (icon, event_type, acting seat, card ids, words the text
# names)), or (events, None) for no line. The turn is the bot's (``TURN``).


def _rows():
    def opening(t, name):
        squirtle = t.put(t.human, SQUIRTLE, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_PROMOTE_ACTIVE, player=t.human, pokemon_id=squirtle.id, reason="opening")],
                ("play", "opening", t.human, [squirtle.id], (name, "Squirtle")))

    def play_basic(t, name):
        pidgey = t.put(t.bot, PIDGEY, ZoneType.BENCH)
        return ([_ev(EventType.PKM_PLAY_BASIC, player=t.bot, pokemon_id=pidgey.id, pokemon_name="Pidgey")],
                ("play", "play_basic", t.bot, [pidgey.id], (name, "Pidgey")))

    def evolve(t, name, **via):
        wartortle = t.put(t.bot, WARTORTLE, ZoneType.BENCH)
        return ([_ev(EventType.PKM_EVOLVE, pokemon_id=wartortle.id, from_name="Squirtle", to_name="Wartortle",
                     player=t.bot, **via)],
                ("evolve", "evolution", t.bot, [wartortle.id], ("Squirtle", "Wartortle")))

    def attach_energy(t, name, card=LAPRAS):
        target = t.put(t.bot, card, ZoneType.ACTIVE_SPOT)
        energy = t.put(t.bot, WATER_ENERGY, ZoneType.BATTLEFIELD)
        target.state.attached_energy.append(energy.id)
        named = (name, "Water Energy") + ((card.name,) if card is LAPRAS else ())
        return ([_ev(EventType.PKM_ATTACH_ENERGY, player=t.bot, energy_id=energy.id, target_id=target.id,
                     energy_type="W")],
                ("energy", "energy", t.bot, [energy.id, target.id], named))

    def trainer(kind, card_def):
        def row(t, name):
            card = t.put(t.bot, card_def, ZoneType.GRAVEYARD)
            return ([_ev(kind, player=t.bot, card_id=card.id, card_name=card_def.name)],
                    ("cast", "trainer", t.bot, [card.id], (name, card_def.name)))
        return row

    def attach_tool(t, name):
        lapras = t.put(t.bot, LAPRAS, ZoneType.BENCH)
        belt = t.put(t.bot, CHOICE_BELT, ZoneType.BATTLEFIELD)
        return ([_ev(EventType.PKM_ATTACH_TOOL, tool_id=belt.id, holder_id=lapras.id, holder_controller=t.bot,
                     source=belt.id)],
                ("play", "tool", t.bot, [belt.id, lapras.id], ("Lapras", "Choice Belt")))

    def detach_tool(t, name):
        lapras = t.put(t.bot, LAPRAS, ZoneType.BENCH)
        belt = t.put(t.bot, CHOICE_BELT, ZoneType.GRAVEYARD)
        return ([_ev(EventType.PKM_DETACH_TOOL, tool_id=belt.id, former_holder_id=lapras.id, source=belt.id)],
                ("discard", "tool", t.bot, [belt.id], ("Choice Belt",)))

    def retreat(t, name):
        lapras = t.put(t.bot, LAPRAS, ZoneType.BENCH)
        pidgey = t.put(t.bot, PIDGEY, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_RETREAT, player=t.bot, retreated_id=lapras.id, promoted_id=pidgey.id)],
                ("retreat", "retreat", t.bot, [lapras.id, pidgey.id], ("Lapras", "Pidgey")))

    def switch(t, name, card=PIDGEY):
        # Boss's Orders, played by the bot: the person's Active changes.
        old = t.put(t.human, SQUIRTLE, ZoneType.BENCH)
        new = t.put(t.human, card, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_SWITCH, player=t.human, old_active=old.id, new_active=new.id)],
                ("retreat", "switch", t.bot, [new.id], (card.name,)))

    def promote(t, name):
        lapras = t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_PROMOTE_ACTIVE, player=t.human, pokemon_id=lapras.id, reason="knockout")],
                ("play", "promote", t.human, [lapras.id], (name, "Lapras")))

    def ability(t, name):
        kirlia = t.put(t.bot, KIRLIA, ZoneType.BENCH)
        return ([_ev(EventType.PKM_USE_ABILITY, player=t.bot, pokemon_id=kirlia.id, ability_name="Refinement")],
                ("ability", "ability", t.bot, [kirlia.id], ("Kirlia", "Refinement")))

    def stadium_use(t, name):
        artazon = t.put(t.bot, ARTAZON, ZoneType.STADIUM_ZONE)
        return ([_ev(EventType.PKM_USE_ABILITY, player=t.bot, stadium_id=artazon.id, ability_name="Artazon")],
                ("ability", "ability", t.bot, [artazon.id], (name, "Artazon")))

    def attack(t, name):
        lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_ATTACK_DECLARE, attacker_id=lapras.id, attack_name="Splash Arch",
                     attack_index=1, targets=[])],
                ("attack", "attack", t.bot, [lapras.id], ("Lapras", "Splash Arch")))

    def damage(t, name):
        growlithe = t.put(t.human, GROWLITHE, ZoneType.ACTIVE_SPOT, damage=20)
        return ([_ev(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=growlithe.id, count=20, total_counters=20)],
                ("damage", "damage", t.bot, [growlithe.id], ("Growlithe", "200")))

    def heal(t, name, **healed):
        lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_HEAL, pokemon_id=lapras.id, **healed)],
                ("heal", "heal", t.bot, [lapras.id], ("Lapras", "30")))

    def status(t, name):
        growlithe = t.put(t.human, GROWLITHE, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_APPLY_STATUS, pokemon_id=growlithe.id, condition="asleep")],
                ("status", "status", t.bot, [growlithe.id], ("Growlithe", "Asleep")))

    def coin_flip(t, name):
        pikachu = t.put(t.bot, PIKACHU, ZoneType.ACTIVE_SPOT)
        return ([_ev(EventType.PKM_COIN_FLIP, result="heads", reason="Thunder Shock", pokemon_id=pikachu.id)],
                ("coin", "coin_flip", t.bot, [pikachu.id], ("Pikachu", "heads")))

    def checkup(kind, counters, condition):
        def row(t, name):
            growlithe = t.put(t.human, GROWLITHE, ZoneType.ACTIVE_SPOT, damage=counters)
            return ([_ev(kind, pokemon_id=growlithe.id, counters=counters, total_counters=counters)],
                    ("damage", "checkup", t.bot, [growlithe.id], ("Growlithe", str(counters * 10), condition)))
        return row

    def sleep(flip, word):
        def row(t, name):
            growlithe = t.put(t.human, GROWLITHE, ZoneType.ACTIVE_SPOT)
            return ([_ev(EventType.PKM_CHECKUP_SLEEP, pokemon_id=growlithe.id, flip_result=flip)],
                    ("status", "checkup", t.bot, [growlithe.id], ("Growlithe", word)))
        return row

    def knockout(t, name):
        squirtle = t.put(t.human, SQUIRTLE, ZoneType.GRAVEYARD, damage=7)
        return ([_ev(EventType.PKM_KNOCKOUT, pokemon_id=squirtle.id, owner=t.human, prize_count=1, was_active=True)],
                ("death", "ko", t.bot, [squirtle.id], ("Squirtle",)))

    def prize(t, name):
        card = t.put(t.human, CHARIZARD_EX, ZoneType.HAND)
        return ([_ev(EventType.PKM_TAKE_PRIZE, player=t.human, card_id=card.id, prizes_remaining=5)],
                ("prize", "prize", t.human, [], (name, "1", "5")))

    def discard_energy(t, name):
        charmander = t.put(t.bot, CHARMANDER, ZoneType.ACTIVE_SPOT)
        fire = t.put(t.bot, FIRE_ENERGY, ZoneType.GRAVEYARD)
        return ([_ev(EventType.PKM_DISCARD_ENERGY, pokemon_id=charmander.id, energy_id=fire.id)],
                ("discard", "discard", t.bot, [charmander.id], ("Charmander", "1")))

    def reveal(result, icon, words, **payload):
        def row(t, name):
            return ([_ev(EventType.PKM_REVEAL, player=t.bot, result=result, **payload)],
                    (icon, "reveal", t.bot, [], words))
        return row

    def ultra_ball_discard(t, name, first=SWITCH, named=("Switch", "Water Energy")):
        cards = [t.put(t.bot, first, ZoneType.GRAVEYARD), t.put(t.bot, WATER_ENERGY, ZoneType.GRAVEYARD)]
        return ([_ev(EventType.PKM_REVEAL, player=t.bot, result="ultra_ball_discard",
                     card_ids=[card.id for card in cards])],
                ("discard", "reveal", t.bot, [card.id for card in cards], (name, *named)))

    def super_rod(t, name):
        cards = [t.put(t.bot, d, ZoneType.LIBRARY) for d in (WATER_ENERGY, SQUIRTLE, BLASTOISE_EX)]
        return ([_ev(EventType.PKM_REVEAL, player=t.bot, result="super_rod", card_ids=[c.id for c in cards])],
                ("discard", "reveal", t.bot, [], (name, "3")))

    return {
        "first_player": lambda t, name: (
            [_ev(EventType.PKM_SETUP, first_player=t.human, second_player=t.bot)],
            ("turn", "setup", t.human, [], (name,))),
        "mulligan": lambda t, name: (
            [_ev(EventType.PKM_MULLIGAN, player=t.human, mulligan_number=1)],
            ("draw", "mulligan", t.human, [], (name,))),
        "opening": opening,
        "play_basic": play_basic,
        "evolve": evolve,
        "evolve_rare_candy": lambda t, name: evolve(t, name, via="Rare Candy"),
        "attach_energy": attach_energy,
        "attach_energy_short": lambda t, name: attach_energy(t, name, card=BLASTOISE_EX),
        "play_item": trainer(EventType.PKM_PLAY_ITEM, NEST_BALL),
        "play_supporter": trainer(EventType.PKM_PLAY_SUPPORTER, PROFESSOR_RESEARCH),
        "play_stadium": trainer(EventType.PKM_PLAY_STADIUM, ARTAZON),
        "attach_tool": attach_tool,
        "detach_tool": detach_tool,
        "retreat": retreat,
        "switch": switch,
        "switch_short": lambda t, name: switch(t, name, card=BLASTOISE_EX),
        "promote": promote,
        "ability": ability,
        "stadium_use": stadium_use,
        "attack": attack,
        "damage": damage,
        "heal_hp_healed": lambda t, name: heal(t, name, counters_removed=3, hp_healed=30),
        "heal_amount": lambda t, name: heal(t, name, amount=30),
        "status": status,
        "coin_flip": coin_flip,
        "checkup_poison": checkup(EventType.PKM_CHECKUP_POISON, 1, "Poison"),
        "checkup_burn": checkup(EventType.PKM_CHECKUP_BURN, 2, "Burn"),
        "checkup_sleep_heads": sleep("heads", "woke"),
        "checkup_sleep_tails": sleep("tails", "Asleep"),
        "knockout": knockout,
        "prize": prize,
        "discard_energy": discard_energy,
        "reveal_partial_draw": reveal("professors_research_partial_draw", "draw", ("3",), requested=7, available=3),
        "reveal_ultra_ball_whiff": reveal("ultra_ball_no_basic_in_deck", "cast", ("Ultra Ball",)),
        "reveal_rare_candy_whiff": reveal("rare_candy_no_target", "cast", ("Rare Candy",)),
        "reveal_ultra_ball_discard": ultra_ball_discard,
        "reveal_ultra_ball_discard_one_name": lambda t, name: ultra_ball_discard(
            t, name, first=WATER_ENERGY, named=("2 Water Energy",)),
        "reveal_ultra_ball_search": reveal("ultra_ball_search", "draw", ()),
        "reveal_super_rod": super_rod,
    }


ROWS = _rows()


def _no_line_rows():
    def opening_bench(t):
        pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH)
        return [_ev(EventType.PKM_PLAY_BASIC, player=t.human, pokemon_id=pidgey.id, pokemon_name="Pidgey",
                    reason="opening")]

    def knockout_tool(t):
        lapras = t.put(t.bot, LAPRAS, ZoneType.GRAVEYARD)
        belt = t.put(t.bot, CHOICE_BELT, ZoneType.GRAVEYARD)
        return [_ev(EventType.PKM_DETACH_TOOL, tool_id=belt.id, former_holder_id=lapras.id, reason="knockout")]

    def prevented_attack(t):
        lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT)
        event = _ev(EventType.PKM_ATTACK_DECLARE, attacker_id=lapras.id, attack_name="Icy Wind", attack_index=0,
                    targets=[])
        event.status = EventStatus.PREVENTED
        return [event]

    def paralysis(t):
        pikachu = t.put(t.human, PIKACHU, ZoneType.ACTIVE_SPOT)
        return [_ev(EventType.PKM_CHECKUP_PARALYSIS, pokemon_id=pikachu.id)]

    def remove_status(t):
        pikachu = t.put(t.human, PIKACHU, ZoneType.BENCH)
        return [_ev(EventType.PKM_REMOVE_STATUS, pokemon_id=pikachu.id, condition="asleep")]

    return {
        "turn_end": lambda t: [_ev(EventType.TURN_END, player=t.bot, turn_number=TURN)],
        "game_start": lambda t: [_ev(EventType.GAME_START, players=[t.human, t.bot])],
        "draw": lambda t: [_ev(EventType.DRAW, player=t.bot, count=7)],
        "prize_tax": lambda t: [_ev(EventType.PKM_PRIZE_TAX, player=t.human, absorbed=1, remaining_tax=0)],
        "remove_status": remove_status,
        "checkup_paralysis": paralysis,
        "opening_bench": opening_bench,
        "knockout_tool": knockout_tool,
        "promote_nobody": lambda t: [_ev(EventType.PKM_PROMOTE_ACTIVE, player=t.human, reason="knockout")],
        "other_kind": lambda t: [_ev(EventType.LIFE_CHANGE, player=t.bot, amount=3)],
        "other_reveal": lambda t: [_ev(EventType.PKM_REVEAL, player=t.bot, result="something_else")],
        "prevented_attack": prevented_attack,
    }


NO_LINE_ROWS = _no_line_rows()


def _check_turn_line(line, seat, name):
    assert (line.event_type, line.icon, line.player, line.turn) == ("turn_start", "turn", seat, TURN), line
    assert name in line.text and str(TURN) in line.text, line.text
    assert line.amount is None and not line.card_ids


@pytest.mark.parametrize("row", list(ROWS))
def test_each_event_writes_its_line(row):
    async def test(t):
        for name in SEAT_NAMES:
            t.session.player_names[t.human] = t.session.player_names[t.bot] = name
            events, (icon, event_type, seat, card_ids, named) = ROWS[row](t, name)

            lines = t.drain(_turn_start(t.bot), *events)

            assert [line.event_type for line in lines] == ["turn_start", event_type], [ln.text for ln in lines]
            _check_turn_line(lines[0], t.bot, name)
            line = lines[1]
            assert (line.icon, line.player, line.turn, line.card_ids) == (icon, seat, TURN, card_ids), line
            assert all(word in line.text for word in named), (line.text, named)
            assert _words(line.text) <= 8, line.text
            assert line.amount is None, line

    _on_table(test)


def test_the_turn_line_names_the_turn_and_its_seat():
    async def test(t):
        for name in SEAT_NAMES:
            t.session.player_names[t.bot] = name
            lines = t.drain(_turn_start(t.bot))
            assert len(lines) == 1, [line.text for line in lines]
            _check_turn_line(lines[0], t.bot, name)
            assert _words(lines[0].text) <= 8

    _on_table(test)


@pytest.mark.parametrize("row", list(NO_LINE_ROWS))
def test_an_event_with_no_line_writes_none(row):
    async def test(t):
        lines = t.drain(_turn_start(t.bot), *NO_LINE_ROWS[row](t))
        assert [line.text for line in lines if line.event_type != "turn_start"] == []

    _on_table(test)


@pytest.mark.parametrize("events", [
    lambda t: [_ev(EventType.PKM_ATTACK_DECLARE, attacker_id="gone", attack_name="Surf", attack_index=0)],
    lambda t: [_ev(EventType.PKM_KNOCKOUT)],
    lambda t: [_ev(EventType.PKM_PLACE_DAMAGE_COUNTERS, pokemon_id=t.zone(t.human, "active_spot")[0])],
    lambda t: [_ev(EventType.PKM_ATTACH_ENERGY, player=t.bot, energy_id="gone",
                   target_id=t.zone(t.bot, "active_spot")[0])],
    lambda t: [_ev(EventType.PKM_TAKE_PRIZE, card_id="gone", prizes_remaining=5)],
    lambda t: [_ev(EventType.PKM_REVEAL, player=t.bot, result="ultra_ball_discard", card_ids=["gone", "gone"])],
    lambda t: [_ev(EventType.PKM_REVEAL, player=t.bot, result="ultra_ball_discard", card_ids=[])],
    lambda t: [_ev(EventType.PKM_PLAY_ITEM, player=t.bot, card_name="Nest Ball")],
    lambda t: [_ev(EventType.TURN_START, turn_number=TURN)],
], ids=["gone-attacker", "no-payload", "no-count", "gone-energy", "no-taker", "gone-discards", "no-discards",
        "no-card-id", "turn-without-seat"])
def test_an_event_missing_a_card_or_key_writes_nothing_and_raises_nothing(events):
    async def test(t):
        lines = t.drain(_turn_start(t.bot), *events(t))
        # At most the bot's turn line, from the TURN_START before the event.
        assert len(lines) <= 1 and all(
            (line.event_type, line.player) == ("turn_start", t.bot) for line in lines), [ln.text for ln in lines]
        assert t.log() is not None  # the next state still builds

    _on_table(test)


# ---------------------------------------------------------------------------
# Runs: Prize cards one seat takes, Energy one Pokémon discards
# ---------------------------------------------------------------------------


def _prizes(t, taker, remaining):
    return [_ev(EventType.PKM_TAKE_PRIZE, player=taker,
                card_id=t.put(taker, CHARIZARD_EX, ZoneType.HAND).id, prizes_remaining=left)
            for left in remaining]


def test_two_prizes_taken_at_once_write_one_line():
    async def test(t):
        for name in SEAT_NAMES:
            t.session.player_names[t.human] = name
            lines = t.drain(_turn_start(t.human), *_prizes(t, t.human, (5, 4)))
            prizes = _of(lines, "prize")
            assert len(prizes) == 1, [line.text for line in lines]
            assert "2 Prizes" in prizes[0].text and "4" in prizes[0].text, prizes[0].text
            assert prizes[0].player == t.human and prizes[0].card_ids == [] and prizes[0].amount is None
            assert _words(prizes[0].text) <= 8

    _on_table(test)


def test_two_energy_discarded_at_once_write_one_line():
    async def test(t):
        charmander = t.put(t.bot, CHARMANDER, ZoneType.ACTIVE_SPOT)
        fires = [t.put(t.bot, FIRE_ENERGY, ZoneType.GRAVEYARD) for _ in range(2)]
        lines = t.drain(_turn_start(t.bot), *[
            _ev(EventType.PKM_DISCARD_ENERGY, pokemon_id=charmander.id, energy_id=fire.id) for fire in fires])
        discards = _of(lines, "discard")
        assert len(discards) == 1, [line.text for line in lines]
        assert "2 Energy" in discards[0].text and "Charmander" in discards[0].text, discards[0].text
        assert discards[0].card_ids == [charmander.id]

    _on_table(test)


def test_two_knockouts_in_one_move_write_two_prize_lines():
    async def test(t):
        knocked = [t.put(t.bot, d, ZoneType.GRAVEYARD) for d in (PIDGEY, SQUIRTLE)]
        events = []
        for pokemon, left in zip(knocked, (5, 4)):
            events.append(_ev(EventType.PKM_KNOCKOUT, pokemon_id=pokemon.id, owner=t.bot, prize_count=1,
                              was_active=False))
            events += _prizes(t, t.human, (left,))
        lines = t.drain(_turn_start(t.human), *events)
        assert [line.text for line in _of(lines, "prize")] == ["Human took 1 Prize, 5 left.",
                                                                "Human took 1 Prize, 4 left."]
        assert [line.card_ids for line in _of(lines, "ko")] == [[knocked[0].id], [knocked[1].id]]

    _on_table(test)


def test_prizes_of_two_takers_side_by_side_are_two_lines():
    async def test(t):
        lines = t.drain(_turn_start(t.human), *_prizes(t, t.human, (5,)), *_prizes(t, t.bot, (5,)))
        assert [line.player for line in _of(lines, "prize")] == [t.human, t.bot]

    _on_table(test)


# ---------------------------------------------------------------------------
# Hidden cards stay hidden (PLAN section 3.3 item 2)
# ---------------------------------------------------------------------------


def _hand_names(t, seat) -> set[str]:
    return {t.state.objects[card_id].name for card_id in t.zone(seat, "hand") if card_id in t.state.objects}


def test_a_drawn_card_writes_no_line():
    async def test(t):
        lines = t.drain(_turn_start(t.bot), _ev(EventType.DRAW, player=t.bot, count=1))
        assert [line for line in lines if line.event_type != "turn_start"] == []

    _on_table(test)


def test_a_mulligan_names_no_card():
    async def test(t):
        lines = t.drain(_turn_start(t.human), _ev(EventType.PKM_MULLIGAN, player=t.human, mulligan_number=1))
        mulligans = _of(lines, "mulligan")
        assert len(mulligans) == 1 and mulligans[0].card_ids == []
        assert not any(name in mulligans[0].text for name in _hand_names(t, t.human)), mulligans[0].text

    _on_table(test)


def test_prizes_taken_name_no_card():
    async def test(t):
        events = _prizes(t, t.human, (5, 4))  # each Prize card a Charizard ex
        lines = t.drain(_turn_start(t.human), *events)
        prizes = _of(lines, "prize")
        assert len(prizes) == 1 and prizes[0].card_ids == []
        assert "Charizard" not in prizes[0].text

    _on_table(test)


def test_ultra_balls_search_names_no_card():
    async def test(t):
        t.put(t.bot, WARTORTLE, ZoneType.HAND)  # the card the search found
        lines = t.drain(_turn_start(t.bot), _ev(EventType.PKM_REVEAL, player=t.bot, result="ultra_ball_search"))
        found = _of(lines, "reveal")
        assert len(found) == 1 and found[0].card_ids == []
        assert "Wartortle" not in found[0].text

    _on_table(test)


def test_no_line_names_a_card_out_of_sight_in_a_whole_game():
    """Over a seeded game to its end (the person ends each turn and answers
    each choice with its first options), every card a line names is, in the
    first state that holds the line, in play, attached to a Pokémon in play,
    in a discard pile or in the Stadium zone. At the base the log held the
    person's own lines only (no card), which pass."""
    async def run():
        session, human, bot = await new_match("pokemon")
        state = session.game.state
        seen: set = set()
        hidden: list = []

        def public_ids() -> set[str]:
            ids: set[str] = set()
            for zone in state.zones.values():
                if zone.type in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
                    for pokemon_id in zone.objects:
                        pokemon = state.objects.get(pokemon_id)
                        ids.add(pokemon_id)
                        if pokemon is not None:
                            ids.update(pokemon.state.attached_energy)
                            ids.add(pokemon.state.attached_tool)
                elif zone.type in (ZoneType.GRAVEYARD, ZoneType.STADIUM_ZONE):
                    ids.update(zone.objects)
            return ids

        async def collect(pid, sent):
            for line in sent["game_log"]:
                key = (line["timestamp"], line["text"], line["event_type"], line["player"])
                if key in seen:
                    continue
                seen.add(key)
                out = [card_id for card_id in line["card_ids"] if card_id not in public_ids()]
                if out:
                    hidden.append((line["text"], out))

        session.on_state_change = collect
        task = asyncio.ensure_future(_play(session))
        try:
            for _ in range(60):
                try:
                    await wait_for_human_turn(session, human, task)
                except AssertionError:
                    break  # the game ended
                await session.handle_action(PlayerActionRequest(action_type="PKM_END_TURN", player_id=human))
            assert session.game.is_game_over()
        finally:
            task.cancel()
            session_manager.sessions.pop(session.id, None)
        assert seen
        assert hidden == []

    asyncio.run(run())


# ---------------------------------------------------------------------------
# End to end: the bot's turn, a person's answers, the turn lines
# ---------------------------------------------------------------------------


def test_the_bots_turn_is_logged_and_the_persons_promotion_after_it(monkeypatch):
    moves = _scripted_bot(monkeypatch)

    async def test(t):
        t.clear(t.human, "active_spot", "bench")
        squirtle = t.put(t.human, SQUIRTLE, ZoneType.ACTIVE_SPOT, damage=6)
        t.put(t.human, LAPRAS, ZoneType.BENCH)
        pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH)
        t.clear(t.bot, "active_spot")
        lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
        research = t.put(t.bot, PROFESSOR_RESEARCH, ZoneType.HAND)
        moves.extend([{"action_type": "PKM_PLAY_SUPPORTER", "card_id": research.id},
                      {"action_type": "PKM_ATTACK", "attack_index": 0, "targets": []}])
        bots_turn = t.game.turn_manager.turn_number + 1

        assert await t.move("PKM_END_TURN") == (True, "")

        assert t.zone(t.human, "active_spot") == []  # knocked out; the promotion is asked
        log = t.log()
        bot_lines = [line for line in log if line.player == t.bot and line.turn == bots_turn
                     and line.event_type in ("turn_start", "trainer", "attack", "damage", "ko")]
        assert [(line.event_type, line.card_ids) for line in bot_lines] == [
            ("turn_start", []), ("trainer", [research.id]), ("attack", [lapras.id]),
            ("damage", [squirtle.id]), ("ko", [squirtle.id])], [line.text for line in log]
        assert [line.text for line in bot_lines[1:]] == [
            "AI Opponent played Professor's Research.", "Lapras used Icy Wind.", "Squirtle took 30 damage.",
            "Squirtle was knocked out."]

        await t.answer([pidgey.id])

        sent_out = _of(t.log(), "promote")
        assert [(line.text, line.player, line.turn, line.card_ids) for line in sent_out] == [
            ("Human sent out Pidgey.", t.human, bots_turn, [pidgey.id])]
        assert await _until(lambda: t.asked_for_move(bots_turn + 1))

    _on_table(test)


def _nest_ball(t):
    t.clear(t.human, "hand", "library")
    ball = t.put(t.human, NEST_BALL, ZoneType.HAND)
    pidgey = t.put(t.human, PIDGEY, ZoneType.LIBRARY)
    t.put(t.human, LAPRAS, ZoneType.LIBRARY)
    return ball, [[pidgey.id]], ("play_basic", [pidgey.id], "Human benched Pidgey.")


def _rare_candy(t):
    t.clear(t.human, "hand", "bench", "active_spot")
    t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT)
    t.put(t.human, SQUIRTLE, ZoneType.BENCH)
    charmander = t.put(t.human, CHARMANDER, ZoneType.BENCH)
    candy = t.put(t.human, RARE_CANDY, ZoneType.HAND)
    t.put(t.human, BLASTOISE_EX, ZoneType.HAND)  # a second pair, so the person is asked
    charizard = t.put(t.human, CHARIZARD_EX, ZoneType.HAND)
    return candy, [[f"{charmander.id}/{charizard.id}"]], (
        "evolution", [charmander.id], "Charmander evolved into Charizard ex.")


def _switch(t):
    t.clear(t.human, "hand", "bench")
    card = t.put(t.human, SWITCH, ZoneType.HAND)
    t.put(t.human, LAPRAS, ZoneType.BENCH)
    pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH)
    return card, [[pidgey.id]], ("switch", [pidgey.id], "Pidgey is now Human's Active.")


def _potion(t):
    t.clear(t.human, "hand", "bench", "active_spot")
    card = t.put(t.human, POTION, ZoneType.HAND)
    t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT, damage=3)
    pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH, damage=1)
    return card, [[pidgey.id]], ("heal", [pidgey.id], "Pidgey healed 10.")


def _tool(t):
    t.clear(t.human, "hand", "bench")
    belt = t.put(t.human, CHOICE_BELT, ZoneType.HAND)
    pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH)
    return belt, [[pidgey.id]], ("tool", [belt.id, pidgey.id], "Pidgey now holds Choice Belt.")


ANSWERS = {"nest_ball": _nest_ball, "rare_candy": _rare_candy, "switch": _switch, "potion": _potion,
           "tool": _tool}


@pytest.mark.parametrize("card", list(ANSWERS))
def test_a_persons_answer_writes_its_line_once(card):
    async def test(t):
        played, answers, (event_type, card_ids, text) = ANSWERS[card](t)
        turn = t.game.turn_manager.turn_number

        assert await t.move("PKM_PLAY_CARD", card_id=played.id) == (True, "")
        for selected in answers:
            await t.answer(selected)
        assert await _until(lambda: t.asked_for_move(turn))

        log = t.log()
        assert len(_of(log, "trainer", played.id)) == 1, [line.text for line in log]
        answered = [line for line in log if line.event_type == event_type and line.card_ids == card_ids]
        assert [(line.text, line.player, line.turn) for line in answered] == [(text, t.human, turn)], \
            [line.text for line in log]

    _on_table(test)


def test_the_bots_own_nest_ball_benches_one_line(monkeypatch):
    moves = _scripted_bot(monkeypatch)

    async def test(t):
        t.clear(t.bot, "bench", "library", "hand")
        ball = t.put(t.bot, NEST_BALL, ZoneType.HAND)
        # The turn's draw takes one card; a Pidgey is left for Nest Ball either way.
        for card in (PIDGEY, PIDGEY, WATER_ENERGY, WATER_ENERGY):
            t.put(t.bot, card, ZoneType.LIBRARY)
        moves.append({"action_type": "PKM_PLAY_ITEM", "card_id": ball.id})
        bots_turn = t.game.turn_manager.turn_number + 1

        await t.move("PKM_END_TURN")
        assert await _until(lambda: t.asked_for_move(bots_turn + 1))

        bench = t.zone(t.bot, "bench")
        assert len(bench) == 1 and t.state.objects[bench[0]].name == "Pidgey"
        benched = _of(t.log(), "play_basic")
        assert [(line.text, line.player, line.turn, line.card_ids) for line in benched] == [
            ("AI Opponent benched Pidgey.", t.bot, bots_turn, bench)]

    _on_table(test)


def test_every_turn_of_either_seat_has_one_turn_line():
    async def test(t):
        first = t.game.turn_manager.turn_number
        await t.move("PKM_END_TURN")
        await wait_for_human_turn(t.session, t.human, t.task)
        assert t.game.turn_manager.turn_number == first + 2

        lines = [(line.turn, line.player) for line in t.log() if line.event_type == "turn_start"]
        started = [(event.payload["turn_number"], event.payload["player"])
                   for event in t.state.event_log if event.type == EventType.TURN_START]
        assert started[-3:] == [(first, t.human), (first + 1, t.bot), (first + 2, t.human)]
        assert lines == started

    _on_table(test, past_opening=False)


def test_a_refused_attack_writes_no_line():
    """Passes at the base too (SRV-2 and PKM-3 write a move's line only when
    the engine takes it); kept so the lines from events keep it."""
    async def test(t):
        attacker = t.state.objects[t.zone(t.human, "active_spot")[0]]
        attacker.state.attached_energy.clear()

        ok, reason = await t.move("PKM_ATTACK", targets=[["0"]])

        assert not ok and "Energy" in reason
        assert [line.text for line in t.log() if line.event_type in ("attack", "damage")] == []

    _on_table(test)


def test_a_persons_attack_says_what_the_engine_did(monkeypatch):
    _scripted_bot(monkeypatch)  # the bot's turn after it does nothing

    async def test(t):
        t.clear(t.human, "active_spot")
        lapras = t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
        t.clear(t.bot, "active_spot")
        pidgey = t.put(t.bot, PIDGEY, ZoneType.ACTIVE_SPOT)
        turn = t.game.turn_manager.turn_number

        assert await t.move("PKM_ATTACK", targets=[["0"]]) == (True, "")

        log = [line for line in t.log() if line.turn == turn]
        assert [(line.text, line.player, line.card_ids) for line in _of(log, "attack")] == [
            ("Lapras used Icy Wind.", t.human, [lapras.id])]
        assert [(line.text, line.card_ids) for line in _of(log, "damage")][:1] == [
            ("Pidgey took 30 damage.", [pidgey.id])]
        assert not [line.text for line in log if "attacked with" in line.text]

    _on_table(test)


# ---------------------------------------------------------------------------
# The merged head: events PKM-5 puts into the event log
# ---------------------------------------------------------------------------


def _bot_attach(t):
    t.clear(t.bot, "active_spot", "hand")
    lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT)
    water = t.put(t.bot, WATER_ENERGY, ZoneType.HAND)
    return ({"action_type": "PKM_ATTACH_ENERGY", "energy_id": water.id, "target_id": lapras.id},
            lambda: lapras.state.attached_energy == [water.id]), (
        "energy", [water.id, lapras.id], "AI Opponent attached Water Energy to Lapras.")


def _bot_basic(t):
    t.clear(t.bot, "bench", "hand")
    pidgey = t.put(t.bot, PIDGEY, ZoneType.HAND)
    return ({"action_type": "PKM_PLAY_BASIC", "card_id": pidgey.id},
            lambda: t.zone(t.bot, "bench") == [pidgey.id]), ("play_basic", [pidgey.id], "AI Opponent benched Pidgey.")


def _bot_evolve(t):
    t.clear(t.bot, "bench", "hand")
    squirtle = t.put(t.bot, SQUIRTLE, ZoneType.BENCH)
    wartortle = t.put(t.bot, WARTORTLE, ZoneType.HAND)
    return ({"action_type": "PKM_EVOLVE", "card_id": wartortle.id, "target_id": squirtle.id},
            lambda: squirtle.name == "Wartortle"), ("evolution", [squirtle.id], "Squirtle evolved into Wartortle.")


def _bot_retreat(t):
    t.clear(t.bot, "active_spot", "bench")
    lapras = t.put(t.bot, LAPRAS, ZoneType.ACTIVE_SPOT, water=2)
    pidgey = t.put(t.bot, PIDGEY, ZoneType.BENCH)
    return ({"action_type": "PKM_RETREAT", "bench_pokemon_id": pidgey.id},
            lambda: t.zone(t.bot, "active_spot") == [pidgey.id]), (
        "retreat", [lapras.id, pidgey.id], "Lapras retreated for Pidgey.")


BOT_MOVES = {"energy": (_bot_attach, "PKM_ATTACH_ENERGY"), "basic": (_bot_basic, "PKM_PLAY_BASIC from the hand"),
             "evolution": (_bot_evolve, "PKM_EVOLVE from the hand"), "retreat": (_bot_retreat, "PKM_RETREAT")}


@pytest.mark.parametrize("move", [pytest.param(name, marks=_pkm5(kind)) for name, (_, kind) in BOT_MOVES.items()])
def test_the_bots_move_writes_its_line(monkeypatch, move):
    moves = _scripted_bot(monkeypatch)

    async def test(t):
        (action, done), (event_type, card_ids, text) = BOT_MOVES[move][0](t)
        moves.append(action)
        bots_turn = t.game.turn_manager.turn_number + 1

        await t.move("PKM_END_TURN")
        assert await _until(lambda: t.asked_for_move(bots_turn + 1))

        assert done()
        lines = [line for line in t.log() if line.turn == bots_turn and line.player == t.bot]
        assert [(line.text, line.card_ids) for line in _of(lines, event_type)] == [(text, card_ids)], \
            [line.text for line in lines]

    _on_table(test)


def _person_attach(t):
    t.clear(t.human, "active_spot", "hand")
    lapras = t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT)
    water = t.put(t.human, WATER_ENERGY, ZoneType.HAND)
    return (dict(action_type="PKM_ATTACH_ENERGY", card_id=water.id, targets=[[lapras.id]]),
            lambda: lapras.state.attached_energy == [water.id],
            ("energy", "energy", [water.id, lapras.id], "Human attached Water Energy to Lapras."))


def _person_basic(t):
    t.clear(t.human, "bench", "hand")
    pidgey = t.put(t.human, PIDGEY, ZoneType.HAND)
    return (dict(action_type="PKM_PLAY_CARD", card_id=pidgey.id), lambda: t.zone(t.human, "bench") == [pidgey.id],
            ("play_basic", "play", [pidgey.id], "Human benched Pidgey."))


def _person_evolve(t):
    t.clear(t.human, "bench", "hand")
    squirtle = t.put(t.human, SQUIRTLE, ZoneType.BENCH)
    wartortle = t.put(t.human, WARTORTLE, ZoneType.HAND)
    return (dict(action_type="PKM_PLAY_CARD", card_id=wartortle.id, targets=[[squirtle.id]]),
            lambda: squirtle.name == "Wartortle",
            ("evolution", "evolve", [squirtle.id], "Squirtle evolved into Wartortle."))


def _person_retreat(t):
    t.clear(t.human, "active_spot", "bench")
    lapras = t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT, water=2)
    pidgey = t.put(t.human, PIDGEY, ZoneType.BENCH)
    return (dict(action_type="PKM_RETREAT", targets=[[pidgey.id]]),
            lambda: t.zone(t.human, "active_spot") == [pidgey.id],
            ("retreat", "retreat", [lapras.id, pidgey.id], "Lapras retreated for Pidgey."))


PERSON_MOVES = {"energy": (_person_attach, "PKM_ATTACH_ENERGY"),
                "basic": (_person_basic, "PKM_PLAY_BASIC from the hand"),
                "evolution": (_person_evolve, "PKM_EVOLVE from the hand"),
                "retreat": (_person_retreat, "PKM_RETREAT")}


@pytest.mark.parametrize("move", [pytest.param(name, marks=_pkm5(kind)) for name, (_, kind) in PERSON_MOVES.items()])
def test_the_persons_move_writes_its_line_once(move):
    async def test(t):
        request, done, (event_type, icon, card_ids, text) = PERSON_MOVES[move][0](t)
        turn = t.game.turn_manager.turn_number

        assert await t.move(**request) == (True, "")

        assert done()
        lines = [line for line in t.log() if line.event_type == event_type]
        assert [(line.text, line.icon, line.card_ids, line.player, line.turn) for line in lines] == [
            (text, icon, card_ids, t.human, turn)], [line.text for line in t.log()]

    _on_table(test)


async def _knock_out_the_bots_ex(t):
    """The person's Lapras knocks out the bot's Active Charizard ex (2 Prizes); the bot has two on its Bench."""
    t.clear(t.human, "active_spot")
    t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
    t.clear(t.bot, "active_spot", "bench")
    charizard = t.put(t.bot, CHARIZARD_EX, ZoneType.ACTIVE_SPOT, damage=32)
    benched = [t.put(t.bot, d, ZoneType.BENCH) for d in (PIDGEY, LAPRAS)]
    turn = t.game.turn_manager.turn_number
    assert await t.move("PKM_ATTACK", targets=[["0"]]) == (True, "")
    assert charizard.zone == ZoneType.GRAVEYARD
    return turn, benched


@_pkm5("PKM_TAKE_PRIZE")
def test_the_prizes_after_a_knockout_are_one_line(monkeypatch):
    _scripted_bot(monkeypatch)  # the bot's turn after it does nothing

    async def test(t):
        turn, _benched = await _knock_out_the_bots_ex(t)
        prizes = [line for line in _of(t.log(), "prize") if line.turn == turn]
        assert [(line.text, line.player, line.card_ids) for line in prizes] == [
            ("Human took 2 Prizes, 4 left.", t.human, [])]

    _on_table(test)


@_pkm5("a bot's PKM_PROMOTE_ACTIVE")
def test_the_bots_promotion_writes_its_line(monkeypatch):
    _scripted_bot(monkeypatch)  # the bot's turn after it does nothing

    async def test(t):
        turn, benched = await _knock_out_the_bots_ex(t)
        active = t.zone(t.bot, "active_spot")
        assert len(active) == 1 and active[0] in {pokemon.id for pokemon in benched}
        promoted = t.state.objects[active[0]]
        sent_out = _of(t.log(), "promote")
        assert [(line.text, line.player, line.turn, line.card_ids) for line in sent_out] == [
            (f"AI Opponent sent out {promoted.name}.", t.bot, turn, [promoted.id])]

    _on_table(test)


@_pkm5("the opening's PKM_PROMOTE_ACTIVE")
def test_the_opening_is_one_line_per_seat_after_both_chose(monkeypatch):
    # At this seed the person holds three Basics, so the opening is asked.
    monkeypatch.setattr(mode_loop, "SEED", 8)

    async def run():
        session, human, bot = await new_match("pokemon")
        task = asyncio.ensure_future(_play(session))
        try:
            asked = await _until(lambda: session.game.get_pending_choice_for_player(human) is not None, 10.0)
            assert asked
            assert _of(session.get_client_state(human).game_log, "opening") == []
            await wait_for_human_turn(session, human, task)

            openings = _of(session.get_client_state(human).game_log, "opening")
            actives = {seat: session.game.state.zones[f"active_spot_{seat}"].objects[0] for seat in (human, bot)}
            assert sorted((line.player, line.card_ids[0], line.turn) for line in openings) == sorted(
                (seat, pokemon_id, 0) for seat, pokemon_id in actives.items())
        finally:
            task.cancel()
            session_manager.sessions.pop(session.id, None)

    asyncio.run(run())


@_pkm5("PKM_SETUP")
def test_the_first_player_is_one_line():
    async def test(t):
        first = t.game.turn_manager.pkm_turn_state.first_player_id
        setups = _of(t.log(), "setup")
        assert [(line.text, line.player, line.turn) for line in setups] == [
            (f"{t.session.player_names[first]} goes first.", first, 0)]

    _on_table(test)


@_pkm5("Ultra Ball's PKM_REVEAL results")
def test_ultra_balls_discards_and_search_write_their_lines():
    async def test(t):
        t.clear(t.human, "hand", "library")
        ball = t.put(t.human, ULTRA_BALL, ZoneType.HAND)
        energy, _potion, switch = (t.put(t.human, d, ZoneType.HAND) for d in (WATER_ENERGY, POTION, SWITCH))
        wartortle = t.put(t.human, WARTORTLE, ZoneType.LIBRARY)
        t.put(t.human, BLASTOISE_EX, ZoneType.LIBRARY)

        assert await t.move("PKM_PLAY_CARD", card_id=ball.id) == (True, "")
        await t.answer([switch.id, energy.id])
        await t.answer([wartortle.id])

        assert wartortle.id in t.zone(t.human, "hand")
        reveals = [(line.text, line.card_ids) for line in _of(t.log(), "reveal")]
        assert reveals == [("Human discarded Switch and Water Energy.", [switch.id, energy.id]),
                           ("Human took a Pokémon from the deck.", [])]

    _on_table(test)


@_pkm5("Super Rod's PKM_REVEAL")
def test_super_rods_answer_writes_its_line():
    async def test(t):
        t.clear(t.human, "hand", "graveyard")
        rod = t.put(t.human, SUPER_ROD, ZoneType.HAND)
        t.put(t.human, WATER_ENERGY, ZoneType.GRAVEYARD)
        blastoise = t.put(t.human, BLASTOISE_EX, ZoneType.GRAVEYARD)

        assert await t.move("PKM_PLAY_CARD", card_id=rod.id) == (True, "")
        await t.answer([blastoise.id])

        assert blastoise.id in t.zone(t.human, "library")
        assert [(line.text, line.card_ids) for line in _of(t.log(), "reveal")] == [
            ("Human shuffled 1 card into the deck.", [])]

    _on_table(test)
