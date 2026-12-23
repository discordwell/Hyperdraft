"""The Pokémon game log: one line for each thing the engine did, for both seats.

``pokemon_line`` writes the line of one event of ``state.event_log``. Every
line keeps PLAN section 3.2 rule 7: at most 8 words with the names the server
gives (a template falls back to its short form past that), and its number in
the text, so the line sets no ``amount``.

- ``player`` is the acting seat: the payload's for the first player, a
  mulligan, the opening, a promotion and a Prize taken; for every other line,
  the seat whose turn it is (``turn_at``).
- A hidden card (a card drawn, a Prize card, the card Ultra Ball's search
  found, a mulligan's hand) is never named and never in ``card_ids``: the log
  is one list for both seats.
- A name comes from the payload where it carries one, else from the card as it
  is when the line is written.
- A run of Prize cards one seat takes, or of Energy one Pokémon discards, is
  one line, written from the run's last event.
- An event that lacks a key, or whose card is gone, writes no line.
"""

from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from typing import Callable, Mapping, Optional, Sequence

from src.engine.types import Event, EventStatus, EventType, GameState
from src.server.modes.base import fits_log_line


@dataclass(frozen=True)
class Line:
    """One log line: its text, icon key, ``event_type``, the cards it is about
    (the acting card first) and the acting seat."""

    text: str
    icon: str
    event_type: str
    card_ids: tuple[str, ...] = ()
    player: Optional[str] = None


def turn_at(log: Sequence[Event], index: int) -> tuple[int, Optional[str]]:
    """The number and seat of the turn the event at ``index`` belongs to: its
    nearest ``TURN_START`` at or before it; ``(0, None)`` before the first."""
    for k in range(index, -1, -1):
        if log[k].type == EventType.TURN_START:
            payload = log[k].payload or {}
            return payload.get("turn_number", 0), payload.get("player")
    return 0, None


def pokemon_line(state: GameState, names: Mapping[str, str], log: Sequence[Event],
                 index: int) -> Optional[Line]:
    """The line of the event at ``log[index]``, or None for an event that
    writes none. ``names`` maps a seat to the name the server gives it."""
    event = log[index]
    template = _TEMPLATES.get(event.type)
    if template is None or event.status == EventStatus.PREVENTED:
        return None
    try:
        return template(_Read(state, names, log, index))
    except _NoLine:
        return None


class _NoLine(Exception):
    """The event lacks a key, or names a card that is gone."""


class _Read:
    """What a template reads of one event."""

    def __init__(self, state: GameState, names: Mapping[str, str], log: Sequence[Event], index: int):
        self.state, self.names, self.log, self.index = state, names, log, index
        self.payload = log[index].payload or {}

    def key(self, name: str):
        value = self.payload.get(name)
        if value is None:
            raise _NoLine
        return value

    def card(self, key: str) -> tuple[str, str]:
        """The id under ``key`` and the card's name as it is now."""
        return self.named(self.key(key))

    def named(self, card_id: str) -> tuple[str, str]:
        card = self.state.objects.get(card_id)
        if card is None:
            raise _NoLine
        return card_id, card.name

    def seat(self, key: str = "player") -> tuple[str, str]:
        """The seat under ``key`` and its name."""
        seat = self.key(key)
        return seat, self.names.get(seat) or "A player"

    def turn_seat(self) -> Optional[str]:
        return turn_at(self.log, self.index)[1]

    def run(self, same: Callable[[Event], bool]) -> Optional[int]:
        """The length of the run of events ``same`` holds for that ends here,
        or None when the next event goes on with it."""
        def holds(event: Event) -> bool:
            return event.status != EventStatus.PREVENTED and same(event)

        if self.index + 1 < len(self.log) and holds(self.log[self.index + 1]):
            return None
        length = 1
        while self.index - length >= 0 and holds(self.log[self.index - length]):
            length += 1
        return length


def _fit(*texts: str) -> str:
    """The first of ``texts`` (the full form, then the short) that fits a log line."""
    return next((text for text in texts if fits_log_line(text)), texts[-1])


def _count(number: int, noun: str) -> str:
    return f"{number} {noun}" if number == 1 else f"{number} {noun}s"


def _and(names: Sequence[str]) -> str:
    """The names in a sentence, a repeated one counted: "2 Fire Energy", "Switch and Water Energy"."""
    parts = [name if times == 1 else f"{times} {name}" for name, times in Counter(names).items()]
    return parts[0] if len(parts) == 1 else f"{', '.join(parts[:-1])} and {parts[-1]}"


# --- The templates, one per event kind -------------------------------------


def _turn_start(e: _Read) -> Line:
    seat, name = e.seat()
    return Line(f"Turn {e.key('turn_number')}: {name}.", "turn", "turn_start", player=seat)


def _setup(e: _Read) -> Line:
    seat, name = e.seat("first_player")
    return Line(f"{name} goes first.", "turn", "setup", player=seat)


def _mulligan(e: _Read) -> Line:
    seat, name = e.seat()
    return Line(f"{name} took a mulligan.", "draw", "mulligan", player=seat)


def _promote(e: _Read) -> Optional[Line]:
    seat, name = e.seat()
    if "pokemon_id" not in e.payload:
        return None  # no Pokémon was left to promote
    pokemon_id, pokemon = e.card("pokemon_id")
    reason = e.payload.get("reason")
    if reason == "opening":
        return Line(f"{name} opened with {pokemon}.", "play", "opening", (pokemon_id,), seat)
    if reason == "knockout":
        return Line(f"{name} sent out {pokemon}.", "play", "promote", (pokemon_id,), seat)
    return None


def _play_basic(e: _Read) -> Optional[Line]:
    if e.payload.get("reason") == "opening":
        return None  # the opening's line names the Active only
    _seat, name = e.seat()
    pokemon_id, _ = e.card("pokemon_id")
    return Line(f"{name} benched {e.key('pokemon_name')}.", "play", "play_basic", (pokemon_id,), e.turn_seat())


def _evolve(e: _Read) -> Line:
    pokemon_id, _ = e.card("pokemon_id")
    return Line(f"{e.key('from_name')} evolved into {e.key('to_name')}.", "evolve", "evolution",
                (pokemon_id,), e.turn_seat())


def _attach_energy(e: _Read) -> Line:
    _seat, name = e.seat()
    energy_id, energy = e.card("energy_id")
    target_id, target = e.card("target_id")
    text = _fit(f"{name} attached {energy} to {target}.", f"{name} attached {energy}.")
    return Line(text, "energy", "energy", (energy_id, target_id), e.turn_seat())


def _play_trainer(e: _Read) -> Line:
    _seat, name = e.seat()
    card_id, _ = e.card("card_id")
    return Line(f"{name} played {e.key('card_name')}.", "cast", "trainer", (card_id,), e.turn_seat())


def _attach_tool(e: _Read) -> Line:
    tool_id, tool = e.card("tool_id")
    holder_id, holder = e.card("holder_id")
    return Line(f"{holder} now holds {tool}.", "play", "tool", (tool_id, holder_id), e.turn_seat())


def _detach_tool(e: _Read) -> Optional[Line]:
    if e.payload.get("reason") == "knockout":
        return None  # the knockout's line says it
    tool_id, tool = e.card("tool_id")
    return Line(f"{tool} was discarded.", "discard", "tool", (tool_id,), e.turn_seat())


def _retreat(e: _Read) -> Line:
    old_id, old = e.card("retreated_id")
    new_id, new = e.card("promoted_id")
    return Line(f"{old} retreated for {new}.", "retreat", "retreat", (old_id, new_id), e.turn_seat())


def _switch(e: _Read) -> Line:
    _seat, name = e.seat()
    new_id, new = e.card("new_active")
    text = _fit(f"{new} is now {name}'s Active.", f"{new} is now Active.")
    return Line(text, "retreat", "switch", (new_id,), e.turn_seat())


def _use_ability(e: _Read) -> Line:
    ability = e.key("ability_name")
    if "stadium_id" in e.payload:
        _seat, name = e.seat()
        stadium_id, _ = e.card("stadium_id")
        return Line(f"{name} used {ability}.", "ability", "ability", (stadium_id,), e.turn_seat())
    pokemon_id, pokemon = e.card("pokemon_id")
    return Line(f"{pokemon} used {ability}.", "ability", "ability", (pokemon_id,), e.turn_seat())


def _attack(e: _Read) -> Line:
    attacker_id, attacker = e.card("attacker_id")
    text = _fit(f"{attacker} used {e.key('attack_name')}.", f"{attacker} attacked.")
    return Line(text, "attack", "attack", (attacker_id,), e.turn_seat())


def _damage(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    return Line(f"{pokemon} took {e.key('count') * 10} damage.", "damage", "damage", (pokemon_id,), e.turn_seat())


def _heal(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    healed = e.payload.get("hp_healed") or e.key("amount")
    return Line(f"{pokemon} healed {healed}.", "heal", "heal", (pokemon_id,), e.turn_seat())


def _apply_status(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    condition = str(e.key("condition")).capitalize()
    return Line(f"{pokemon} is now {condition}.", "status", "status", (pokemon_id,), e.turn_seat())


def _coin_flip(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    result = e.key("result")
    if e.payload.get("reason") == "burn_cure":
        # One line for the flip and what it did; the PKM_REMOVE_STATUS after heads writes none.
        done = "Burn ended" if result == "heads" else "still Burned"
        return Line(f"{pokemon} flipped {result}: {done}.", "coin", "checkup", (pokemon_id,), e.turn_seat())
    return Line(f"{pokemon} flipped {result}.", "coin", "coin_flip", (pokemon_id,), e.turn_seat())


def _remove_status(e: _Read) -> Optional[Line]:
    """Only the Checkup's end of Paralysis; an evolution's, a retreat's or the Burn flip's removal writes none."""
    if e.payload.get("reason") != "checkup" or e.payload.get("condition") != "paralyzed":
        return None
    pokemon_id, pokemon = e.card("pokemon_id")
    return Line(f"{pokemon} is no longer Paralyzed.", "status", "checkup", (pokemon_id,), e.turn_seat())


def _player_loses(e: _Read) -> Optional[Line]:
    """A deck-out: the turn's draw found the deck empty."""
    if e.payload.get("reason") != "deck_out":
        return None
    seat, name = e.seat()
    return Line(f"{name} could not draw.", "end", "loss", player=seat)


def _checkup_damage(condition: str) -> Callable[[_Read], Line]:
    def template(e: _Read) -> Line:
        pokemon_id, pokemon = e.card("pokemon_id")
        return Line(f"{pokemon} took {e.key('counters') * 10} from {condition}.", "damage", "checkup",
                    (pokemon_id,), e.turn_seat())
    return template


def _checkup_sleep(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    text = f"{pokemon} woke up." if e.key("flip_result") == "heads" else f"{pokemon} is still Asleep."
    return Line(text, "status", "checkup", (pokemon_id,), e.turn_seat())


def _knockout(e: _Read) -> Line:
    pokemon_id, pokemon = e.card("pokemon_id")
    return Line(f"{pokemon} was knocked out.", "death", "ko", (pokemon_id,), e.turn_seat())


def _take_prize(e: _Read) -> Optional[Line]:
    taker, name = e.seat()
    taken = e.run(lambda event: event.type == EventType.PKM_TAKE_PRIZE
                  and (event.payload or {}).get("player") == taker)
    if taken is None:
        return None
    prizes = _count(taken, "Prize")
    text = _fit(f"{name} took {prizes}, {e.key('prizes_remaining')} left.", f"{name} took {prizes}.")
    return Line(text, "prize", "prize", player=taker)


def _discard_energy(e: _Read) -> Optional[Line]:
    pokemon_id, pokemon = e.card("pokemon_id")
    discarded = e.run(lambda event: event.type == EventType.PKM_DISCARD_ENERGY
                      and (event.payload or {}).get("pokemon_id") == pokemon_id)
    if discarded is None:
        return None
    return Line(f"{pokemon} discarded {discarded} Energy.", "discard", "discard", (pokemon_id,), e.turn_seat())


def _reveal(e: _Read) -> Optional[Line]:
    _seat, name = e.seat()
    result = e.payload.get("result")
    seat = e.turn_seat()
    if result == "professors_research_partial_draw":
        return Line(f"{name} drew only {_count(e.key('available'), 'card')}.", "draw", "reveal", player=seat)
    if result == "ultra_ball_no_basic_in_deck":
        return Line("Ultra Ball found no Pokémon.", "cast", "reveal", player=seat)
    if result == "rare_candy_no_target":
        return Line("Rare Candy evolved nothing.", "cast", "reveal", player=seat)
    if result == "ultra_ball_discard":
        cards = [e.named(card_id) for card_id in e.key("card_ids")]
        if not cards:
            return None
        text = _fit(f"{name} discarded {_and([card for _, card in cards])}.",
                    f"{name} discarded {_count(len(cards), 'card')}.")
        return Line(text, "discard", "reveal", tuple(card_id for card_id, _ in cards), seat)
    if result == "ultra_ball_search":
        text = _fit(f"{name} took a Pokémon from the deck.", f"{name} searched out a Pokémon.")
        return Line(text, "draw", "reveal", player=seat)
    if result == "super_rod" and e.key("card_ids"):
        shuffled = _count(len(e.key("card_ids")), "card")
        return Line(f"{name} shuffled {shuffled} into the deck.", "discard", "reveal", player=seat)
    return None


_TEMPLATES: dict[EventType, Callable[[_Read], Optional[Line]]] = {
    EventType.TURN_START: _turn_start,
    EventType.PKM_SETUP: _setup,
    EventType.PKM_MULLIGAN: _mulligan,
    EventType.PKM_PROMOTE_ACTIVE: _promote,
    EventType.PKM_PLAY_BASIC: _play_basic,
    EventType.PKM_EVOLVE: _evolve,
    EventType.PKM_ATTACH_ENERGY: _attach_energy,
    EventType.PKM_PLAY_ITEM: _play_trainer,
    EventType.PKM_PLAY_SUPPORTER: _play_trainer,
    EventType.PKM_PLAY_STADIUM: _play_trainer,
    EventType.PKM_ATTACH_TOOL: _attach_tool,
    EventType.PKM_DETACH_TOOL: _detach_tool,
    EventType.PKM_RETREAT: _retreat,
    EventType.PKM_SWITCH: _switch,
    EventType.PKM_USE_ABILITY: _use_ability,
    EventType.PKM_ATTACK_DECLARE: _attack,
    EventType.PKM_PLACE_DAMAGE_COUNTERS: _damage,
    EventType.PKM_HEAL: _heal,
    EventType.PKM_APPLY_STATUS: _apply_status,
    EventType.PKM_COIN_FLIP: _coin_flip,
    EventType.PKM_REMOVE_STATUS: _remove_status,
    EventType.PLAYER_LOSES: _player_loses,
    EventType.PKM_CHECKUP_POISON: _checkup_damage("Poison"),
    EventType.PKM_CHECKUP_BURN: _checkup_damage("Burn"),
    EventType.PKM_CHECKUP_SLEEP: _checkup_sleep,
    EventType.PKM_KNOCKOUT: _knockout,
    EventType.PKM_TAKE_PRIZE: _take_prize,
    EventType.PKM_DISCARD_ENERGY: _discard_energy,
    EventType.PKM_REVEAL: _reveal,
}
