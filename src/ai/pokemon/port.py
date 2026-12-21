"""Pokémon's ``GamePort`` (PLAN §1.3), over the rules API ``src.engine.pokemon_legal_actions``.

A game steps one decision at a time through ``PORT.apply``, with no turn manager loop: after each move the port
runs what follows it (``settle``) until a seat must decide again: an owed promotion opened, the knockouts after an
answer, the turn's end (``PokemonTurnManager.end_turn``) and the next turn's start (``begin_turn``), as the server's
``run_turn`` runs them.

Decisions. ``choice`` when ``state.pending_choice`` is open: a promotion, a Trainer's pick that was not a field of
its play, a search's pick, an attack's own pick. Otherwise ``main``, the seat whose turn it is. The mulligan is
forced and the opening is placed in ``setup_game`` before the first decision (``plans.opening`` is a bot's answer).

Every seat answers through the port. Inside ``apply`` no seat counts as a bot (``turn_manager.ai_players`` and the
priority system's are emptied for the call), so a choice any move opens stays on ``state.pending_choice`` and is
the next decision, of the seat that owes it, never the engine's fallback pick. The server's bots answer inline only
on its own turn path (``run_turn``); a fork of a served match has no bot handler (the fork cuts ``src.server``), and
through the port its bot seat decides as any other.

``legal`` at ``main`` is the board's list (``offered_pokemon_actions``: the legal moves, and the refused ones with
the engine's reason), with two changes:

- same-named cards in one hand make one move, the first in hand order: two Fire Energy are one attachment;
- a play that opens a choice over things its seat can see (a Pokémon in play, its own hand, a discard pile: Switch,
  Boss's Orders, Potion, Rare Candy's pair, a Tool's holder, Ultra Ball's two discards) is listed once per answer,
  the answer in ``targets``, read by making the play on a fork. An answer of several cards is one action per set
  of names it allows, the card's own pick alone where the sets are more than ``SETS_CAP`` (Super Rod: up to three
  of a whole discard pile; the evaluation reads nothing of a library, so every set scores alike). A choice over a
  library (Nest Ball, Ultra Ball's search) is not: the play is listed once, ``chance``, and its pick is a ``choice``
  decision once the search has shown the cards.

An ``Action``: ``kind`` the move's type, lowercased, with no ``PKM_`` (``play_item``, ``attack``, ...), or at a
``choice`` the choice's kind (``promote``, ``nest_ball``, ...); ``source`` the card played (the Basic, the
evolution card, the Energy attached, the Trainer), the retreating or attacking Active, the Pokémon whose Ability is
used, the Stadium used; ``targets`` the Pokémon evolved or given Energy, the Benched Pokémon a retreat
promotes followed by the Energy it discards, the Energy an attack discards, a play's answer, a choice's answer;
``modes`` an attack's index. The Energy a move discards (``discard_energy_ids``, PKM-7) is in ``targets`` only where
the attached Energy give a choice. ``id`` is the type and what the move names: a card in a hand by its name, any
other object by its id, which every world of one position shares (a world re-deals only hidden zones).

``chance`` marks a move whose outcome the seat cannot see coming (PLAN §1.4 step 5): a play whose rules text draws,
searches, shuffles, flips or reveals (``is_chance``: Professor's Research, Iono, Judge, Nest Ball, Ultra Ball, Super
Rod; an Ability or a Stadium's use by the same words), and every attack and End turn: each ends the turn (the
checkup's flips, a Prize the seat cannot see, the next seat's draw), and an attack may flip (Confusion). Read from
the text, not from the fork: whether a search finds a card would tell the seat what its library holds.

``redeal`` pools, for the seat: its own library with its own Prizes (it cannot see its Prizes), and the other
seat's hand, library and Prizes. A card in play, beneath a Pokémon, attached, in a discard pile or in the Stadium
zone is in no zone list a pool names. While the seat's own search is open (its choice's options lie in its
library) its library is pooled alone, so the options it is shown stay in it. A seat that once searched is not
held to know which of its cards are Prizes after the search (a weaker belief, never a leak).
"""
from __future__ import annotations

import random
from contextlib import contextmanager
from itertools import combinations
from typing import Any, Iterator, Optional

from src.ai.core.fork import fork, redeal_pools
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine.pokemon_choices import choice_kind, default_answer
from src.engine.pokemon_legal_actions import DISCARD_FIELD, apply_pokemon_action, offered_pokemon_actions
from src.engine.pokemon_stack import cards_beneath
from src.engine.pokemon_turn import TurnEnd
from src.engine.types import Event, EventType, ZoneType

SETS_CAP = 12
CHANCE_WORDS = ("draw", "search", "shuffle", "flip", "reveal")
# The plays the board lists that may open a choice for the seat that makes them.
CHOOSING = frozenset({"play_item", "play_supporter", "use_ability", "use_stadium"})
HAND_KINDS = frozenset({"play_basic", "evolve", "attach_energy", "play_item", "play_supporter", "play_stadium"})
ENDS_TURN = frozenset({"attack", "end_turn"})
IN_PLAY = (ZoneType.ACTIVE_SPOT, ZoneType.BENCH)
# Where a card's face is seen by both seats; a hand is seen by its owner.
PUBLIC_ZONES = frozenset({ZoneType.ACTIVE_SPOT, ZoneType.BENCH, ZoneType.GRAVEYARD, ZoneType.STADIUM_ZONE,
                          ZoneType.BATTLEFIELD, ZoneType.LOST_ZONE})
FLAGS = {"energy_attached": "energy_attached_this_turn", "supporter_played": "supporter_played_this_turn",
         "stadium_played": "stadium_played_this_turn", "stadium_used": "stadium_used_this_turn",
         "retreated": "retreated_this_turn"}


# ---------------------------------------------------------------------------
# The game's own steps
# ---------------------------------------------------------------------------

def over(game: Any) -> bool:
    """The turn manager's own test: a seat lost, or all Prizes are taken, or a seat has no Pokémon in play."""
    return game.turn_manager._is_game_over()


@contextmanager
def every_seat_decides(game: Any) -> Iterator[None]:
    """No seat answers a choice inline for the length of the block: each choice stays open for the port."""
    tm, priority = game.turn_manager, getattr(game, "priority_system", None)
    held = tm.ai_players, getattr(priority, "ai_players", None)
    tm.ai_players = set()
    if priority is not None:
        priority.ai_players = set()
    try:
        yield
    finally:
        tm.ai_players = held[0]
        if priority is not None:
            priority.ai_players = held[1]


def settle(game: Any) -> list[Event]:
    """Run what follows a move until a seat must decide or the game is over.

    In the main phase (``pkm_turn_state.ending`` None), as the server's ``_run_human_turn`` does after a move or
    an answer: an owed promotion is opened, then the knockouts are checked. Once the main phase is over,
    ``end_turn`` runs to a choice or to the turn's close, and ``begin_turn`` starts the next turn.
    """
    tm = game.turn_manager
    ts = tm.pkm_turn_state
    state = game.state
    events: list[Event] = []
    with every_seat_decides(game):
        while not over(game) and state.pending_choice is None:
            if ts.ending is None:
                events.extend(tm._open_owed_promotion())
                if state.pending_choice is not None:
                    break
                knockouts = tm._check_pokemon_knockouts()
                if not knockouts:
                    break
                events.extend(knockouts)
            elif ts.ending == TurnEnd.CLOSED:
                events.extend(tm.begin_turn())
            else:
                events.extend(tm.end_turn())
    return events


def start(game: Any) -> list[Event]:
    """The first turn's start, once ``setup_game`` has placed the openings and flipped the coin."""
    with every_seat_decides(game):
        return game.turn_manager.begin_turn()


# ---------------------------------------------------------------------------
# Reading the position
# ---------------------------------------------------------------------------

def opponent(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


def _objects(game: Any, key: str) -> list[Any]:
    zone = game.state.zones.get(key)
    return [game.state.objects[oid] for oid in (zone.objects if zone else []) if oid in game.state.objects]


def in_play(game: Any, seat: str) -> list[Any]:
    """The seat's Active, then its Bench in order."""
    return _objects(game, f"active_spot_{seat}") + _objects(game, f"bench_{seat}")


def _option_id(option: Any) -> Any:
    return option.get("id") if isinstance(option, dict) else option


def _option_objects(game: Any, option_id: Any) -> list[Any]:
    """The objects an option names: one, or a Rare Candy pair ``"<basic>/<stage 2>"``."""
    parts = option_id.split("/") if isinstance(option_id, str) else [option_id]
    return [game.state.objects[p] for p in parts if p in game.state.objects]


def _seen_by(game: Any, obj: Any, seat: str) -> bool:
    if obj.zone in PUBLIC_ZONES:
        return True
    return obj.zone == ZoneType.HAND and obj.id in game.state.zones[f"hand_{seat}"].objects


def _public(game: Any, choice: Any) -> bool:
    """Whether every option of ``choice`` is a thing its seat can see without it."""
    for option in choice.options:
        objects = _option_objects(game, _option_id(option))
        if not objects or not all(_seen_by(game, obj, choice.player) for obj in objects):
            return False
    return True


def _name(game: Any, option_id: Any) -> str:
    return "/".join(obj.name for obj in _option_objects(game, option_id)) or str(option_id)


def answers(game: Any, choice: Any) -> list[tuple[str, ...]]:
    """Each answer ``choice`` takes: one option, or none where none is allowed; a set of several, one per set of
    names, or the card's own pick alone when the sets are more than ``SETS_CAP``."""
    ids = [_option_id(option) for option in choice.options]
    low, high = choice.min_choices, choice.max_choices
    if high <= 1:
        return ([()] if low == 0 else []) + [(i,) for i in ids]
    sets: dict[tuple[str, ...], tuple[str, ...]] = {}
    for size in range(low, min(high, len(ids)) + 1):
        for picked in combinations(ids, size):
            sets.setdefault(tuple(sorted(_name(game, i) for i in picked)), picked)
            if len(sets) > SETS_CAP:
                return [tuple(default_answer(choice))]
    return list(sets.values())


def _trial(game: Any, seat: str, payload: dict) -> Optional[list[tuple[str, ...]]]:
    """Make ``payload`` on a fork: the answers of the choice it opens for ``seat`` over things the seat can see,
    or None when it opens none (or one over a library)."""
    trial = fork(game)
    with every_seat_decides(trial):
        ok, reason, _events = apply_pokemon_action(trial, seat, payload)
        if not ok:
            raise RuntimeError(f"the board offers {payload} and the rule refuses it: {reason}")
        choice = trial.state.pending_choice
        if choice is not None and choice.player == seat and _public(trial, choice):
            return answers(trial, choice)
    return None


def is_chance(text: str) -> bool:
    """Whether a card's rules text draws, searches, shuffles, flips or reveals: what follows it then depends on
    what its seat cannot see. Read from the text alone, so the legal list says nothing of a hidden zone."""
    words = (text or "").lower()
    return any(word in words for word in CHANCE_WORDS)


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def _ref(game: Any, ident: Any) -> str:
    """How an action's id names a thing: a card in a hand by its name, a Rare Candy pair part by part, any other
    object by its id."""
    if isinstance(ident, str) and "/" in ident:
        return "/".join(_ref(game, part) for part in ident.split("/"))
    obj = game.state.objects.get(ident)
    return obj.name if obj is not None and obj.zone == ZoneType.HAND else str(ident)


def _action(game: Any, kind: str, label: str, source: Optional[str], targets: tuple = (), modes: tuple = (),
            disabled: Optional[str] = None, chance: bool = False) -> Action:
    parts = [kind, _ref(game, source) if source else "", *(_ref(game, t) for t in targets), *map(str, modes)]
    return Action("|".join(parts), label, kind, source=source, targets=tuple(targets), modes=tuple(modes),
                  disabled_reason=disabled, chance=chance)


def _fields(game: Any, seat: str, kind: str, payload: dict) -> tuple[Optional[str], tuple, tuple]:
    """``(source, targets, modes)`` of a board offer's payload."""
    active = next(iter(_objects(game, f"active_spot_{seat}")), None)
    discards = tuple(payload.get(DISCARD_FIELD) or ())
    if kind in ("play_basic", "play_item", "play_supporter", "play_stadium"):
        return payload.get("card_id"), (), ()
    if kind == "evolve":
        return payload.get("card_id"), tuple(t for t in (payload.get("target_id"),) if t), ()
    if kind == "attach_energy":
        return payload.get("energy_id"), tuple(t for t in (payload.get("target_id"),) if t), ()
    if kind == "retreat":
        return active.id if active else None, (payload["bench_pokemon_id"], *discards), ()
    if kind == "use_ability":
        return payload.get("pokemon_id"), (), ()
    if kind == "use_stadium":
        return next((o.id for o in _objects(game, "stadium_zone")), None), (), ()
    if kind == "attack":
        return active.id if active else None, discards, (int(payload["attack_index"]),)
    return None, (), ()


def payload_of(game: Any, seat: str, a: Action) -> Optional[dict]:
    """The rules API's payload for a ``main`` action, or None for an action no move has."""
    kind = a.kind
    if kind in ("play_basic", "play_item", "play_supporter", "play_stadium"):
        return {"action_type": f"PKM_{kind.upper()}", "card_id": a.source}
    first = a.targets[0] if a.targets else None
    if kind == "evolve":
        return {"action_type": "PKM_EVOLVE", "card_id": a.source, "target_id": first}
    if kind == "attach_energy":
        return {"action_type": "PKM_ATTACH_ENERGY", "energy_id": a.source, "target_id": first}
    if kind == "retreat":
        return {"action_type": "PKM_RETREAT", "bench_pokemon_id": first,
                **({DISCARD_FIELD: list(a.targets[1:])} if a.targets[1:] else {})}
    if kind == "use_ability":
        return {"action_type": "PKM_USE_ABILITY", "pokemon_id": a.source}
    if kind == "use_stadium":
        return {"action_type": "PKM_USE_STADIUM"}
    if kind == "attack" and a.modes:
        return {"action_type": "PKM_ATTACK", "attack_index": a.modes[0], "targets": [],
                **({DISCARD_FIELD: list(a.targets)} if a.targets else {})}
    if kind == "end_turn":
        return {"action_type": "PKM_END_TURN"}
    return None


def _main_actions(game: Any, seat: str) -> list[Action]:
    out: list[Action] = []
    seen: set = set()
    trials: dict[str, tuple] = {}
    for offer in offered_pokemon_actions(game, seat):
        kind = offer["type"].removeprefix("PKM_").lower()
        source, targets, modes = _fields(game, seat, kind, offer["payload"])
        refused = offer.get("disabled_reason")
        name = game.state.objects[source].name if kind in HAND_KINDS and source in game.state.objects else source
        key = (kind, name, targets, modes, refused is None)
        if key in seen:
            continue
        seen.add(key)
        if refused is not None:
            out.append(_action(game, kind, offer["label"], source, targets, modes, disabled=refused))
            continue
        if kind in CHOOSING:
            if name not in trials:
                trials[name] = _trial(game, seat, offer["payload"])
            picks, chance = trials[name], is_chance(_text(game, kind, source))
            for pick in picks if picks is not None else [()]:
                label = offer["label"] + (f": {', '.join(_name(game, p) for p in pick)}" if pick else "")
                out.append(_action(game, kind, label, source, pick, modes, chance=chance))
            continue
        out.append(_action(game, kind, offer["label"], source, targets, modes, chance=kind in ENDS_TURN))
    return out


def _text(game: Any, kind: str, source: Optional[str]) -> str:
    """The rules text a play acts on: a Trainer's, a Pokémon's Ability's, the Stadium's use."""
    card_def = game.state.objects[source].card_def if source in game.state.objects else None
    if card_def is None:
        return ""
    if kind in ("use_ability", "use_stadium"):
        return (card_def.ability or {}).get("text", "") or card_def.text or ""
    return card_def.text or ""


def _choice_actions(game: Any, choice: Any) -> list[Action]:
    kind = choice_kind(choice)
    kind_name = kind.value if kind is not None else "choice"
    out = []
    for pick in answers(game, choice):
        label = (f"{choice.prompt} " + (", ".join(_name(game, p) for p in pick) if pick else "None")).strip()
        out.append(_action(game, kind_name, label, None, pick))
    return out


# ---------------------------------------------------------------------------
# The port
# ---------------------------------------------------------------------------

class PokemonPort:
    def decision(self, game: Any) -> Optional[Decision]:
        if over(game):
            return None
        choice = game.state.pending_choice
        if choice is not None:
            return Decision(choice.player, "choice")
        ts = game.turn_manager.pkm_turn_state
        if ts.ending is not None or ts.active_player_id is None:
            raise RuntimeError(f"the turn is between steps (ending {ts.ending}): settle(game) or start(game) runs them")
        return Decision(ts.active_player_id, "main")

    def legal(self, game: Any, d: Decision) -> list[Action]:
        if d.kind == "choice":
            return _choice_actions(game, game.state.pending_choice)
        return _main_actions(game, d.seat)

    def apply(self, game: Any, a: Action) -> Result:
        d = self.decision(game)
        if d is None:
            return Result(False, "The game is over.")
        seat = d.seat
        with every_seat_decides(game):
            if d.kind == "choice":
                choice = game.state.pending_choice
                ok, reason, events = game.submit_choice(choice.id, seat, list(a.targets))
                if not ok:
                    return Result(False, reason)
                events = list(events)
                # As the server's ``_run_human_turn``: an answer that knocks a Pokemon out (Aura Sphere's) is
                # checked at once, before the turn's end runs its checkup.
                ts = game.turn_manager.pkm_turn_state
                if ts.ending == TurnEnd.BEFORE_CHECKUP and game.state.pending_choice is None and not over(game):
                    events.extend(game.turn_manager._check_pokemon_knockouts())
            else:
                payload = payload_of(game, seat, a)
                if payload is None:
                    return Result(False, "That is not a move in this game.")
                ok, reason, events = apply_pokemon_action(game, seat, payload)
                if not ok:
                    return Result(False, reason)
                events = list(events)
                choice = game.state.pending_choice
                # A choice over things the seat sees was listed in the play, its answer in ``targets``.
                if a.kind in CHOOSING and choice is not None and choice.player == seat and _public(game, choice):
                    answered, why, more = game.submit_choice(choice.id, seat, list(a.targets))
                    if not answered:
                        raise RuntimeError(f"{a.id}: the play was made and its choice refused {a.targets}: {why}")
                    events.extend(more)
                if a.kind in ENDS_TURN:
                    game.turn_manager.pkm_turn_state.ending = TurnEnd.BEFORE_CHECKUP
        events = [*events, *settle(game)]
        return Result(True, "", tuple(e.type.name for e in events))

    def view(self, game: Any, seat: str) -> View:
        """What ``seat`` sees, with no object id: both boards, both discard piles, the Stadium, the turn's flags,
        Prizes left and the hand, library and Prize counts; its own hand by name; an open choice's options by name
        when it is the seat's own."""
        state = game.state
        ts = game.turn_manager.pkm_turn_state
        other = opponent(game, seat)
        who = lambda pid: None if pid is None else ("you" if pid == seat else "opponent")  # noqa: E731

        def side(pid: str) -> dict:
            player = state.players[pid]
            return {
                "active": [pokemon_facts(game, o) for o in _objects(game, f"active_spot_{pid}")],
                "bench": [pokemon_facts(game, o) for o in _objects(game, f"bench_{pid}")],
                "discard": [o.name for o in _objects(game, f"graveyard_{pid}")],
                "prizes_left": player.prizes_remaining,
                "hand": (sorted(o.name for o in _objects(game, f"hand_{pid}")) if pid == seat
                         else len(state.zones[f"hand_{pid}"].objects)),
                "library": len(state.zones[f"library_{pid}"].objects),
                "prize_cards": len(state.zones[f"prize_cards_{pid}"].objects),
                "flags": {key: bool(getattr(player, attr, False)) for key, attr in FLAGS.items()},
            }

        choice = state.pending_choice
        open_choice = None
        if choice is not None:
            kind = choice_kind(choice)
            open_choice = {"seat": who(choice.player), "kind": kind.value if kind else "choice"}
            if choice.player == seat:
                open_choice["options"] = [_name(game, _option_id(o)) for o in choice.options]
                open_choice["pick"] = [choice.min_choices, choice.max_choices]
        return View.of(seat, {
            "turn": state.turn_number, "phase": ts.phase.name.lower(), "active": who(ts.active_player_id),
            "first": who(ts.first_player_id), "ending": ts.ending.value if ts.ending else None,
            "stadium": [o.name for o in _objects(game, "stadium_zone")], "choice": open_choice,
            "you": side(seat), "opponent": side(other),
        })

    def outcome(self, game: Any) -> Optional[Outcome]:
        if not over(game):
            return None
        state = game.state
        winner = game.get_winner()
        loser = next((pid for pid in state.players if pid != winner), None)
        if any(e.type == EventType.PLAYER_LOSES and e.payload.get("reason") == "deck_out" for e in state.event_log):
            cause = "deck_out"
        elif winner is not None and state.players[winner].prizes_remaining == 0:
            cause = "prizes"
        elif loser is not None and not in_play(game, loser):
            cause = "no_pokemon"
        else:
            cause = "loss"
        return Outcome(winner, cause, state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Each seat's deck by card name, sorted: every card it owns. Both decks are public (the door deals Fire
        and Water)."""
        lists: dict[str, list[str]] = {pid: [] for pid in game.state.players}
        for obj in game.state.objects.values():
            if obj.owner in lists:
                lists[obj.owner].append(obj.name)
        return {pid: sorted(names) for pid, names in lists.items()}

    def redeal(self, fork_: Any, seat: str, rng: random.Random) -> None:
        other = opponent(fork_, seat)
        choice = fork_.state.pending_choice
        library = fork_.state.zones[f"library_{seat}"].objects
        searching = choice is not None and choice.player == seat and any(
            _option_id(o) in library for o in choice.options)
        own = [[f"library_{seat}"]] if searching else [[f"library_{seat}", f"prize_cards_{seat}"]]
        redeal_pools(fork_, seat, rng, [*own, [f"hand_{other}", f"library_{other}", f"prize_cards_{other}"]])

    def facts(self, game: Any) -> dict[str, Any]:
        """What ``state_digest`` cannot read: each Pokémon in play (``pokemon_facts``, by zone in order), each
        seat's turn flags and Prizes left, the turn state, an open choice and the promotions owed."""
        state = game.state
        ts = game.turn_manager.pkm_turn_state
        choice = state.pending_choice
        return {
            "turn": {"phase": ts.phase.name, "first": ts.first_player_id, "active": ts.active_player_id,
                     "game_turns": ts.game_turn_count, "ending": ts.ending.value if ts.ending else None},
            "players": {pid: {"prizes_remaining": p.prizes_remaining,
                              **{key: bool(getattr(p, attr, False)) for key, attr in FLAGS.items()}}
                        for pid, p in state.players.items()},
            "pokemon": {pid: [{"id": o.id, "turns_in_play": o.state.turns_in_play, **pokemon_facts(game, o)}
                              for o in in_play(game, pid)] for pid in state.players},
            "choice": None if choice is None else [choice.player, (choice.callback_data or {}).get("pkm_choice"),
                                                   [_option_id(o) for o in choice.options],
                                                   choice.min_choices, choice.max_choices],
            "owed": list(getattr(game.combat_manager, "promotions_owed", [])),
        }


def pokemon_facts(game: Any, obj: Any) -> dict[str, Any]:
    """One Pokémon in play, by name: HP left, damage counters, Energy (in order), Tool, statuses, the cards
    beneath (top down), whether it came into play or evolved this turn, and whether its Ability was used."""
    state = game.state
    hp = (obj.card_def.hp or 0) if obj.card_def else 0
    return {
        "name": obj.name, "hp_left": max(0, hp - obj.state.damage_counters * 10),
        "damage": obj.state.damage_counters,
        "energy": [state.objects[e].name for e in obj.state.attached_energy if e in state.objects],
        "tool": state.objects[obj.state.attached_tool].name if obj.state.attached_tool in state.objects else None,
        "status": sorted(obj.state.status_conditions),
        "beneath": [card.name for card in cards_beneath(state, obj)],
        "played_this_turn": obj.state.turns_in_play == 0,
        "evolved_this_turn": bool(obj.state.evolved_this_turn),
        "ability_used": bool(getattr(obj.state, "ability_used_this_turn", False)),
    }


PORT = PokemonPort()
