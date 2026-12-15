"""The Clankers `GamePort` over the rules-as-data core `src.engine.clankers_core` (PLAN §1.3).

The game is a `ClankersGame`, a small mutable holder that `apply` and `redeal`
change in place. `state` is the core's `State`, which `core.apply` mutates.
`known` is what each seat has seen of the cards hidden from the other, `plays`
counts each seat's plays by card name (the ladder's casts), and `digest` is a
sha256 chain over every taken action's events (the ladder's digest). Nothing
else is on it, so a fork copies only the core's records, one `random.Random`,
lists, dicts and strings.

Seats are the core's seat ids. The ladder and the puzzle file use "p1", which
moves on odd turns, and "p2".

Decisions. The core's pending kind maps main to `main`, attack to `attack`,
block to `block`, refill to `choice` (its two actions take and decline the
refill) and choice to `choice`. A choice can belong to the seat whose turn it
is not: a Recursion Hook destroyed while blocking asks its owner.

Actions are `clankers_core.legal_actions`, field for field (`id`, `label`,
`kind`, `source`, `targets`, `modes`, `placement`, `x`, `disabled_reason`),
with `chance` set. An attack is the core's steps, `declare_attacker` for each
unit and then `confirm_attack`; a block is `declare_blocker` for each pair and
then `confirm_blocks`. `attackers` and `blocks` stay empty: one action per
subset or per assignment would list up to 2^n or (a+1)^b actions at every
decision, and the server and the client send the same steps. `apply` hands the
id to `core.apply`, which matches it among its legal actions.

`chance` is true for an enabled action when what follows it, up to the next
decision and through every automatic step, can resolve an effect of the acting
seat's that touches its library: an effect whose verb is draw, scry, scrap the
top card or may-scrap the top card, or whose "then" is draw
(`touches_library`). A "may" that asks first (may-scrap the top card, scrap
from hand and then draw) touches the library only when the seat answers yes,
so its answer is the chance action and the action that asks is not. Which of
the seat's effects can resolve is read from the card data, by the action's
kind:

- take the refill: when it draws more cards than the seat knows on top;
- play: the card's own enter and resolve effects; a chassis's chassis-enters
  effects on the seat's floor, its own included; a part's attach effects (its
  this-attached, its host's attached-to-this); a transient's play-a-transient
  effects on the seat's Core and floor. What a reached effect does is followed
  one step: putting a card onto the floor reaches that card's enter effects,
  dealing damage reaches the damage moments (absorbs, destroyed, host-destroys)
  of the seat's floor, moving a part reaches the attach effects;
- attach: the attach effects; activate: the activated effect and what it does;
- end the phase: from Assemble when combat will be skipped (turns 1 and 2, or
  no ready unit), the seat's start-of-Reassemble effects; from Reassemble, its
  end-of-turn effects and the destroyed effects of a unit whose integrity bonus
  until end of turn ends at Cleanup;
- confirm the attack: the attackers' host-attacks effects, and with no attacker
  or no ready defender, the start-of-Reassemble effects;
- confirm the blocks: the damage moments of the seat's blockers and their parts;
- choose: yes to scrapping the top card (Memory Blade), a card scrapped from
  hand when a draw follows (Heuristic Sentry), the seat's waiting triggers, the
  rest of a transient the choice stopped, and the automatic steps after it;
- decline the refill, declare an attacker or a blocker: never.

An effect's condition (the card entering or played, "first each turn"), its
once-each-turn use and its played-this-turn check are read; a check on the
scrap heap or on a host's damage is taken as holding. Over-marking only cuts a
planned line early; under-marking would let the planner play on a world's draw,
so `tests/ai/clankers/test_port.py`'s census checks every taken action of 200
random games against what it did. A disabled action has `chance` False.

`view(game, seat)` is what the seat may see: the turn, the active seat, the
phase, the deathclock and the result; the attackers, blocks, bonuses until end
of turn or combat (`temps`), the waiting triggers and the once-each-turn uses;
per seat its Core (id and name), integrity, compute, scrap, plays this turn,
locked add-ons, waiting discounts, every floor object with every field and its
name, the scrap heap in order (ids and names), and its hand and library sizes;
the seat's own hand; the other hand as its slots in order, a slot the seat
knows named and every other slot None; the cards on top of its own library it
knows, in order; the card resolving, if a transient was stopped mid-play; and
the waiting choice, with its `seen` only when the seat is the one choosing. It
never holds the other hand beyond what the seat knows, either library beyond
the seat's own known top, the RNG, or the other seat's choice labels. A core id
is given in library order after the shuffle, so an id names a deck position: no
id of a card the seat cannot see is in the view.

What a seat knows (`known[seat]`), worked out in `apply` by comparing where
each card is before and after the core's apply:

- `hand`: the cards in the other seat's hand that came there from a public zone
  (a floor, a scrap heap, resolving), for example a transient returned by
  Garbage Collector, Memory Buffer or Recursion Hook; each stays known until it
  leaves that hand;
- `top`: the cards on top of its own library that it kept after its own scry,
  in order; each stays known until it leaves the top.

The cards its own waiting scry looks at are `state.choice["seen"]`. None of
this is in `facts`, so two states that differ only in what a seat has seen
give one `state_digest`.

`redeal(game, seat, rng)` deals again, in place, everything hidden from `seat`,
in two pools: the other seat's hand cards that `seat` does not know with the
other seat's library; and the seat's own library below its known top (the
known top and its own waiting scry's `seen` stay where they are, in order).
Each pool is dealt canonically: its slots in a fixed order (hand slots in hand
order, then the library from the top) take the pool's object ids in ascending
number, then those objects take the pool's names, sorted and then shuffled
with `rng`. A hidden object holds only its name, owner and zone, so moving ids
among hidden slots changes nothing else, and the world depends only on the
seat's view and `rng`. The core's RNG is then reseeded from `rng` (the core
draws from it only at the deal); the other seat's waiting scry, if any, looks
at the new top cards; and the other seat's knowledge is dropped, since the
world is dealt from this seat's view.

`facts(game)` is `clankers_core.to_json(state)`: the whole position but the
RNG, as JSON values with core ids (`o<n>`). `state_digest(game, facts)` hashes a
game with no `state.zones` from its facts alone.

A core `Result`'s `notes` (a part that "landed solo") has no field in the
port's `Result`; the server reads them from the core's `apply`.
"""
from __future__ import annotations

import hashlib
import json
import random
from dataclasses import dataclass, field
from typing import Any, Iterable, Optional, Sequence

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import clankers_core as core

SEATS = ("p1", "p2")
KIND = {"main": "main", "attack": "attack", "block": "block", "refill": "choice", "choice": "choice"}


@dataclass
class ClankersGame:
    """A Clankers game for the port: the core's state, what each seat knows, plays per seat, and an event digest."""

    state: core.State
    known: dict[str, dict[str, list[str]]] = field(default_factory=dict)
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""


def new_game(seed: int, seats: Sequence[core.SeatSpec]) -> ClankersGame:
    """A dealt game, as `clankers_core.new_game` deals it."""
    return ClankersGame(core.new_game(seed, seats))


def _num(oid: str) -> int:
    return int(oid[1:])


def _other(state: core.State, seat: str) -> str:
    return state.order[1] if seat == state.order[0] else state.order[0]


def _card(state: core.State, oid: str) -> core.Card:
    return core.card_named(state.objects[oid].card)


def _known(game: ClankersGame, seat: str) -> dict[str, list[str]]:
    return game.known.get(seat) or {"hand": [], "top": []}


def known_top(game: ClankersGame, seat: str) -> list[str]:
    """The cards on top of `seat`'s own library it knows, in order: those it kept after its scry, and those its own
    waiting scry looks at."""
    state = game.state
    n = len(_known(game, seat)["top"])
    choice = state.choice
    if choice is not None and choice["seat"] == seat:
        n = max(n, len(choice["seen"]))
    return state.seats[seat].library[:n]


# ── chance ───────────────────────────────────────────────────────────────────

_LIBRARY_VERBS = frozenset({core.DRAW, core.SCRY, core.SCRAP_TOP, core.MAY_SCRAP_TOP})
_MOVES = frozenset({core.DRAW, core.SCRY, core.SCRAP_TOP})  # the verbs that touch it without asking first
_DAMAGE_VERBS = frozenset({core.DEAL_DAMAGE, core.DEAL_POWER_DAMAGE, core.DEAL_WEAPON_DAMAGE})
_HURT = (core.ABSORBS, core.DESTROYED, core.HOST_DESTROYS)  # what damage to a unit of the seat's can set off
_CONDITIONED = (core.CHASSIS_ENTERS, core.PLAY_TRANSIENT, core.ATTACHED_TO_THIS)  # moments that read a card


def touches_library(eff: core.Effect) -> bool:
    """Whether an effect moves a card out of its controller's library or shows it one."""
    return eff.do in _LIBRARY_VERBS or eff.then == core.DRAW


def _moves_when_it_resolves(eff: core.Effect) -> bool:
    """Whether an effect touches the library as it resolves. A "may" that asks first (may-scrap the top card, scrap
    from hand and then draw) touches it only when the seat answers yes, so its `choose` is the chance action."""
    return eff.do in _MOVES


class _Reach:
    """What an action of `seat` can set off of the seat's own effects before its next decision (module docstring)."""

    def __init__(self, state: core.State, seat: str, known_top: int = 0):
        self.state, self.seat = state, seat
        self.st = state.seats[seat]
        self.known_top = known_top  # how many cards on top of the seat's library it knows

    def own(self) -> list[str]:
        return [self.st.core] + self.st.floor

    def fires(self, oids: Iterable[str], when: str, played: dict, *, card: Optional[core.Card] = None,
              queued: bool = False) -> bool:
        """Whether an effect of `when` on one of `oids` touches the library and may resolve. `card` is the card a
        conditioned moment reads (the chassis entering, the transient played, the part attached). A `queued`
        trigger already passed its condition and its once-each-turn count when it triggered."""
        state = self.state
        for oid in oids:
            for i, eff in enumerate(core.all_effects(_card(state, oid))):
                if eff.when != when or not _moves_when_it_resolves(eff):
                    continue
                if eff.once_each_turn and not queued and [oid, i] in state.once:
                    continue
                if when in _CONDITIONED and card is not None and not _matches(eff.condition, card, played):
                    continue
                if eff.check is not None and not eff.instead and not _holds(eff.check, played):
                    continue
                return True
        return False

    def does(self, oid: str, whens: tuple[str, ...], targets: Sequence[str], played: dict, depth: int = 0, *,
             queued: bool = False) -> bool:
        """Whether an effect of `oid` at one of `whens` touches the library, or what it does reaches one that does."""
        if any(self.fires([oid], when, played, queued=queued) for when in whens):
            return True
        if depth > 2:
            return True  # deeper chains than the data holds: marked, never missed
        for eff in core.all_effects(_card(self.state, oid)):
            if eff.when not in whens:
                continue
            if eff.do == core.PUT_ONTO_FLOOR and any(self.enters(t, played, depth + 1) for t in targets[:1]):
                return True
            if eff.do in _DAMAGE_VERBS and self.hurt(self.st.floor, played):
                return True
            if eff.do == core.MOVE_SELF and targets and self.attach(oid, targets[0], played):
                return True
        return False

    def enters(self, oid: str, played: dict, depth: int = 0) -> bool:
        card = _card(self.state, oid)
        if self.does(oid, (core.ENTERS,), (), played, depth):
            return True
        return card.kind == core.CHASSIS and self.fires(self.own() + [oid], core.CHASSIS_ENTERS, played, card=card)

    def attach(self, part: str, host: str, played: dict) -> bool:
        return (self.fires([part], core.THIS_ATTACHED, played)
                or self.fires([host], core.ATTACHED_TO_THIS, played, card=_card(self.state, part)))

    def hurt(self, oids: Iterable[str], played: dict) -> bool:
        oids = list(oids)
        return any(self.fires(oids, when, played) for when in _HURT)

    def transient(self, oid: str, targets: Sequence[str], start: int, played: dict) -> bool:
        """A transient's effects from the `start`th on, then the play-a-transient moment of the seat's Core and floor."""
        effects = core.all_effects(_card(self.state, oid))
        for eff in effects[start:]:
            if eff.when != core.RESOLVES:
                continue
            if _moves_when_it_resolves(eff) and (eff.check is None or eff.instead or _holds(eff.check, played)):
                return True
            if eff.do == core.PUT_ONTO_FLOOR and targets and self.enters(targets[0], played):
                return True
            if eff.do in _DAMAGE_VERBS and self.hurt(self.st.floor, played):
                return True
        return self.fires(self.own(), core.PLAY_TRANSIENT, played, card=_card(self.state, oid))

    def reassemble(self, played: dict) -> bool:
        return self.fires(self.own(), core.START_OF_REASSEMBLE, played)

    def turn_end(self, played: dict) -> bool:
        return self.fires(self.own(), core.END_OF_YOUR_TURN, played) or self.cleanup(played)

    def cleanup(self, played: dict) -> bool:
        """A unit whose integrity bonus until end of turn ends at Cleanup may be destroyed there."""
        state = self.state
        ending = {t.obj for t in state.temps if t.stat == core.INTEGRITY and t.until == core.UNTIL_END_OF_TURN}
        if not ending:
            return False
        units = [o for o in self.st.floor if o in ending or state.objects[o].host in ending
                 or any(p in ending for p in state.objects[o].parts)]
        hit = [x for o in units for x in (o, *state.objects[o].parts)]
        return self.fires(hit, core.DESTROYED, played)

    def combat_skipped(self) -> bool:
        return self.state.turn <= core.NO_COMBAT_TURNS or not _ready_units(self.state, self.seat)


def _matches(cond: core.Condition, card: core.Card, played: dict) -> bool:
    """The core's condition, read against the counts as they stand once the action's play is counted."""
    if cond.kind is not None and card.kind != cond.kind:
        return False
    if cond.min_printed_integrity is not None and card.integrity < cond.min_printed_integrity:
        return False
    return not cond.first_each_turn or played.get(card.kind, 0) == 1


def _holds(check: core.Check, played: dict) -> bool:
    if check.test == core.IF_PLAYED:
        return played.get(check.kind, 0) >= check.n
    if check.test == core.IF_PLAYED_NONE:
        return played.get(check.kind, 0) == 0
    return True  # the scrap heap and a host's damage can change before the trigger resolves


def _ready_units(state: core.State, seat: str) -> list[str]:
    return [o for o in state.seats[seat].floor if core.is_unit(state, o) and not state.objects[o].exhausted]


def is_chance(game: ClankersGame, seat: str, a: core.Action) -> bool:
    """Whether what follows enabled action `a` of `seat` can move a card out of its library or show it one."""
    return _chance(_Reach(game.state, seat, len(known_top(game, seat))), a)


def _chance(r: _Reach, a: core.Action) -> bool:
    state, kind = r.state, a.kind
    played = r.st.played
    if kind == "take_refill":  # it draws; only cards the seat kept on top after its scry are no news
        return min(core.HAND_SIZE - len(r.st.hand), len(r.st.library)) > r.known_top
    if kind == "play":
        card = _card(state, a.source)
        played = {**played, card.kind: played.get(card.kind, 0) + 1}
        if card.kind == core.TRANSIENT:
            return r.transient(a.source, a.targets, 0, played)
        if r.enters(a.source, played):
            return True
        return card.kind in core.PARTS and a.placement is not None and r.attach(a.source, a.placement, played)
    if kind == "attach":
        return r.attach(a.source, a.placement, played)
    if kind == "activate":
        eff = core.activated(_card(state, a.source))[a.modes[0]]
        if _moves_when_it_resolves(eff):
            return True
        if eff.do == core.PUT_ONTO_FLOOR:
            return r.enters(a.targets[0], played)
        if eff.do in _DAMAGE_VERBS:
            return r.hurt(r.st.floor, played)
        return eff.do == core.MOVE_SELF and r.attach(a.source, a.targets[0], played)
    if kind == "end_phase":
        if state.phase == core.ASSEMBLE:
            return r.combat_skipped() and r.reassemble(played)
        return r.turn_end(played)
    if kind == "confirm_attack":
        parts = [p for o in state.attackers for p in state.objects[o].parts]
        if r.fires(parts, core.HOST_ATTACKS, played):
            return True
        defender_ready = _ready_units(state, _other(state, r.seat))
        return (not state.attackers or not defender_ready) and r.reassemble(played)
    if kind == "confirm_blocks":
        blockers = list(state.blocks.values())
        return r.hurt([x for b in blockers for x in (b, *state.objects[b].parts)], played)
    if kind == "choose":
        return _choose_chance(r, a, played)
    return False


def _choose_chance(r: _Reach, a: core.Action, played: dict) -> bool:
    state, seat = r.state, r.seat
    record = state.choice
    eff = core.all_effects(_card(state, record["source"]))[record["effect"]]
    if (eff.do == core.MAY_SCRAP_TOP and a.modes == (1,)) or (eff.do == core.SCRAP_FROM_HAND and a.targets
                                                                and eff.then == core.DRAW):
        return True
    for w in state.waiting:
        if state.objects[w["source"]].owner != seat:
            continue
        weff = core.all_effects(_card(state, w["source"]))[w["effect"]]
        if r.does(w["source"], (weff.when,), w["info"].get("targets", ()), played, queued=True):
            return True
    if record["play"] is not None and r.transient(record["source"], record["play"]["targets"],
                                                  record["play"]["next"], played):
        return True
    phase, active = state.phase, state.active
    if seat == active and phase == core.BLOCKERS:
        return not _ready_units(state, _other(state, seat)) and r.reassemble(played)
    if seat == active and phase == core.END_COMBAT:
        return r.reassemble(played)
    if phase == core.CLEANUP:
        return r.cleanup(played) if seat == active else r.fires(r.own(), core.START_OF_BOOT, played)
    return False


# ── the port ─────────────────────────────────────────────────────────────────


class ClankersPort:
    def decision(self, game: ClankersGame) -> Optional[Decision]:
        p = core.pending(game.state)
        return None if p is None else Decision(p.seat, KIND[p.kind])

    def legal(self, game: ClankersGame, d: Decision) -> list[Action]:
        state = game.state
        p = core.pending(state)
        if p is None or p.seat != d.seat or KIND[p.kind] != d.kind:
            return []
        reach = _Reach(state, p.seat, len(known_top(game, p.seat)))
        return [Action(a.id, a.label, a.kind, a.source, a.targets, a.modes, a.placement, a.x, a.disabled_reason,
                       chance=a.disabled_reason is None and _chance(reach, a))
                for a in core.legal_actions(state, p.seat)]

    def apply(self, game: ClankersGame, a: Action) -> Result:
        state = game.state
        hands = {s: set(st.hand) for s, st in state.seats.items()}
        libraries = {s: set(st.library) for s, st in state.seats.items()}
        scry_seat = _scry_seat(state) if a.kind == "choose" else None
        # The core matches by id alone, so the cards a scry keeps are read from the core's own
        # action with that id, never from the targets the caller sent.
        kept = next((c.targets for c in core.legal_actions(state, scry_seat) if c.id == a.id), ()) if scry_seat else ()
        step = core.apply(state, core.Action(a.id, a.label, a.kind))
        if not step.ok:
            return Result(False, step.reason)
        _learn(game, hands, libraries, scry_seat, kept)
        for e in step.events:
            if e["kind"] == "play":
                plays = game.plays[state.order.index(e["seat"])]
                plays[e["card"]] = plays.get(e["card"], 0) + 1
        blob = json.dumps(step.events, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
        game.digest = hashlib.sha256((game.digest + blob).encode()).hexdigest()
        return Result(True, "", tuple(e["kind"] for e in step.events))

    def view(self, game: ClankersGame, seat: str) -> View:
        state = game.state
        other = _other(state, seat)
        knows = set(_known(game, seat)["hand"])

        def named(oid: str) -> dict[str, str]:
            return {"id": oid, "name": state.objects[oid].card}

        def on_floor(oid: str) -> dict[str, Any]:
            o = state.objects[oid]
            return {"id": o.id, "name": o.card, "owner": o.owner, "zone": o.zone, "damage": o.damage,
                    "exhausted": o.exhausted, "host": o.host, "parts": list(o.parts), "counters": dict(o.counters)}

        def public(s: core.Seat) -> dict[str, Any]:
            return {"core": named(s.core), "integrity": s.integrity, "compute": s.compute, "scrap": s.scrap,
                    "played": dict(s.played), "add_ons_locked": s.add_ons_locked,
                    "discounts": [dict(d) for d in s.discounts], "floor": [on_floor(o) for o in s.floor],
                    "scrap_heap": [named(o) for o in s.scrap_heap], "hand_size": len(s.hand),
                    "library_size": len(s.library)}

        choice = state.choice
        shown = None
        if choice is not None:
            shown = {k: json.loads(json.dumps(choice[k])) for k in ("seat", "source", "effect", "info", "play")}
            if choice["seat"] == seat:
                shown["seen"] = [named(o) for o in choice["seen"]]
        result = state.result
        return View.of(seat, {
            "seat": seat,
            "turn": state.turn,
            "active": state.active,
            "phase": state.phase,
            "deathclock": state.deathclock,
            "result": None if result is None else {"winner": result.winner, "cause": result.cause,
                                                   "turns": result.turns},
            "attackers": list(state.attackers),
            "blocks": dict(state.blocks),
            "temps": [{"obj": t.obj, "stat": t.stat, "n": t.n, "until": t.until, "source": t.source}
                      for t in state.temps],
            "waiting": json.loads(json.dumps(state.waiting)),
            "once": [list(k) for k in state.once],
            "seats": {s: public(state.seats[s]) for s in state.order},
            "hand": [named(o) for o in state.seats[seat].hand],
            "other_hand": [named(o) if o in knows else None for o in state.seats[other].hand],
            "library_top": [named(o) for o in known_top(game, seat)],
            "resolving": [named(o) for o, obj in state.objects.items() if obj.zone == core.RESOLVING],
            "choice": shown,
        })

    def outcome(self, game: ClankersGame) -> Optional[Outcome]:
        r = core.outcome(game.state)
        return None if r is None else Outcome(r.winner, r.cause, r.turns)

    def known_lists(self, game: ClankersGame) -> dict[str, list[str]]:
        """Per seat, the names of the cards it owns, its Core aside: one per copy, sorted."""
        state = game.state
        cores = {st.core for st in state.seats.values()}
        return {s: sorted(o.card for o in state.objects.values() if o.owner == s and o.id not in cores)
                for s in state.order}

    def redeal(self, fork: ClankersGame, seat: str, rng: random.Random) -> None:
        state = fork.state
        other = _other(state, seat)
        mine, theirs = state.seats[seat], state.seats[other]
        knows = set(_known(fork, seat)["hand"])
        pinned = len(known_top(fork, seat))
        pools = [
            [(theirs.hand, i) for i, o in enumerate(theirs.hand) if o not in knows]
            + [(theirs.library, i) for i in range(len(theirs.library))],
            [(mine.library, i) for i in range(pinned, len(mine.library))],
        ]
        for slots in pools:
            ids = sorted((zone[i] for zone, i in slots), key=_num)
            names = sorted(state.objects[o].card for o in ids)
            rng.shuffle(names)
            for (zone, i), oid, name in zip(slots, ids, names):
                zone[i] = oid
                obj = state.objects[oid]
                obj.card = name
                obj.zone = core.HAND if zone is theirs.hand else core.LIBRARY
        state.rng = random.Random(rng.getrandbits(64))
        choice = state.choice
        if choice is not None and choice["seat"] == other and choice["seen"]:
            choice["seen"] = theirs.library[:len(choice["seen"])]
        fork.known = {**fork.known, other: {"hand": [], "top": []}}

    def facts(self, game: ClankersGame) -> dict[str, Any]:
        return core.to_json(game.state)


PORT = ClankersPort()


def _scry_seat(state: core.State) -> Optional[str]:
    """The seat answering its own scry, when the waiting choice is one."""
    choice = state.choice
    if choice is None:
        return None
    eff = core.all_effects(_card(state, choice["source"]))[choice["effect"]]
    return choice["seat"] if eff.do == core.SCRY else None


def _learn(game: ClankersGame, hands: dict[str, set], libraries: dict[str, set], scry_seat: Optional[str],
           kept: Sequence[str]) -> None:
    """Update what each seat knows after an apply (module docstring)."""
    state = game.state
    known = {}
    for seat in state.order:
        other = _other(state, seat)
        was = _known(game, seat)
        knew = set(was["hand"])
        hand = [o for o in state.seats[other].hand
                if o in knew or (o not in hands[other] and o not in libraries[other])]
        top_set = set(was["top"]) | (set(kept) if seat == scry_seat else set())
        top = []
        for o in state.seats[seat].library:
            if o not in top_set:
                break
            top.append(o)
        known[seat] = {"hand": hand, "top": top}
    game.known = known
