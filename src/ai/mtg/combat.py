"""Magic combat for the bot: a small exact model of the engine's combat, a block
solver and an attack chooser (PLAN §1.6).

Everything here but ``snapshot_of`` is a pure function over a frozen snapshot.
The engine stays the authority: the model only ranks choices, and
``tests/ai/mtg/test_combat_differential.py`` checks on seeded positions that
``resolve`` gives what the engine's combat gives.

Shapes
------
An attack is a tuple of ``(attacker id, defender id)`` pairs, the defender being
the defending player's id or a planeswalker's id. A block assignment is a tuple
of ``(blocker id, attacker id)`` pairs. ``resolve`` takes legal declarations
(``attack_is_legal``, ``blocks_are_legal``).

``resolve``: the engine's combat, step by step
----------------------------------------------
0. The state-based check the declare steps' priority loops run.
1. First-strike step, if an attacker or blocker has first strike or double
   strike. Attackers in declaration order, then blockers in declaration order,
   each still on the battlefield with power above 0:

   - an unblocked attacker deals its power to its defender;
   - a blocked attacker divides its power among its blockers still alive as the
     engine does (``divide_damage``): lethal damage (toughness minus damage
     marked, at most 1 with deathtouch) to those worth most together, and with
     trample, once all of them have it, the rest to its defender; without
     trample it deals nothing when none is alive;
   - a blocker deals its power to its attacker if that attacker is alive.

   Damage to a player lowers life. Damage to a planeswalker lowers loyalty, to
   no less than 0; every hit at a planeswalker that was on the battlefield as
   the step began is dealt, even once an earlier hit of the step took it to 0.
   Damage to a creature is marked; from a deathtouch source the mark is raised
   to the creature's toughness. Lifelink gains the source's controller the
   damage dealt to a player, a planeswalker or a creature, unless a creature
   that stops life gain (Sunspine Lynx: "Players can't gain life") was on the
   battlefield as the step began.
2. The state-based check: a player at 0 life or less has lost (for good, even
   if lifelink raises the life later); a creature with toughness 0 or less
   dies; one with damage at least its toughness dies unless indestructible; a
   planeswalker at 0 loyalty dies (CR 704.5i), once.
3. Regular step: the attackers and blockers without first strike, and the
   double strikers, still alive; the same rules; the check again.

Before step 0, as the attack is declared: when the attacking seat attacks with
one or more Lizards, each of its creatures with an attack ping (Hired Claw:
"Whenever you attack with one or more Lizards, this creature deals 1 damage to
target opponent", once a turn) deals that damage to the defending player, and
the check of step 0 reads the life it leaves.

An attacker and its blockers fight alone: no creature's damage reaches another
fight, so ``resolve`` fights each attacker on its own (``_fight``, cached, which
the solvers reuse) and adds the fights up step by step, where life, losing and
a planeswalker's death are settled.

Where the engine departs from the Comprehensive Rules, the model follows the
engine (a change to the engine then shows in the differential test):

- Deathtouch raises the damage marked to the creature's toughness when the
  damage is dealt (``pipeline/handlers/damage.py``), so the creature dies at the
  next check as a lethal-damage death. CR 704.5h destroys it as a deathtouch
  death; an indestructible creature survives both ways.
``CombatManager.check_blocks`` refuses a creature declared as the blocker of two
attackers, a creature with "can't block" and a creature with shadow blocking
one without it (CR 509.1a, 702.28b; MTG-21), as the model does: a blocker is one
of ``_get_legal_blockers``, blocks one attacker, and with shadow blocks only a
creature with shadow.

The model sees two triggered or static abilities of served creatures, by name
(``PINGS``, ``STOPS_LIFE_GAIN``): Hired Claw's attack ping and Sunspine Lynx's
"Players can't gain life". It does not see any other triggered ability (attack,
block, damage and death triggers), pumps or prevention during combat, creatures
that must attack, or protection. The differential's pool leaves out the served
creatures whose combat shows such a thing.

The solvers
-----------
``best_blocks`` (the defender's reply) tries the assignments ``check_blocks``
accepts, double blocks and no block included, each scored by
``score(resolve(...), defender)``; the best wins, ties to fewer blockers, then
to the earlier in the enumeration order, which comes from the snapshot's order
(never from ids). Pruning, which assumes a monotone score (more of your
creatures and life, fewer of theirs, never score lower, and damage marked on a
survivor does not count, since it is gone at end of turn):

- a chump, a group of blockers in which one dies and the attacker lives, is
  tried only when the attackers on the player could leave it ``IN_REACH`` life or less, or,
  on an attacker at a planeswalker, when the attackers at it could deal its
  loyalty or more;
- units equal in every field but id are interchangeable: one assignment of
  them is tried;
- the order an attacker's blockers are declared in is not searched: its
  controller divides the damage;
- a group of blockers on an attacker is dropped when a group of some of the
  same blockers does as well for the defender on that attacker: the attacker
  dies if it died, the dead blockers are some of the others', and the life and
  loyalty lost are no more;
- past 6 attackers or 6 blockers, the 6 most dangerous attackers (power, twice
  for double strike) meet the 6 most valuable blockers and the rest go
  unblocked (``BlockPlan.cut``);
- a large search (over 64 assignments) tries each attacker's best groups first
  and drops a branch whose best possible end (the attackers left counted dead
  and harmless, the defender given all the life its blockers could gain)
  scores below the best found.

``best_attack`` tries each subset of the creatures that can attack (past 8, the
8 with the most power; the rest stay home), each at the player or at one of
the defender's planeswalkers, at most 4,096 assignments: fewer attackers at a
planeswalker first, then fewer attackers. For each, the defender replies with
``best_blocks``, and the result is scored for the attacker. Then the
crack-back: the defender's next attack, with every creature it has left that
can attack on its own turn (untapped by then, damage gone), at the attacker or
at its planeswalkers (at most ``CRACK_AT_WALKERS`` creatures at planeswalkers),
into the attacker's creatures still untapped (those that stayed home, and
attackers with vigilance), which block by ``best_blocks``. The defender
picks the crack-back that scores best for it; the attack's value is its score,
and what attacking brings beside the fight (``Unit.gift``), less what the
crack-back loses it, and no further turn is looked at. Ties go to
the attack that sends fewer creatures, then to the earlier one. Its pruning
(``plan_attack``) is minimax with alpha-beta cutoffs and needs a zero-sum score
as well: ``score(o, attacker) == -score(o, defender)``.

The bot scores combat with ``worth.Score``; ``default_score`` is the plain one the tests use.
"""
from __future__ import annotations

import itertools
import math
from collections import Counter
from dataclasses import dataclass, field, replace
from functools import cached_property, lru_cache
from typing import Callable, Iterator, Optional

from src.engine.combat import divide_damage
from src.engine.planeswalker import get_loyalty, is_planeswalker
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.warp import is_warp_pending

KEYWORDS = frozenset({"flying", "reach", "first_strike", "double_strike", "deathtouch", "lifelink",
                      "trample", "menace", "vigilance", "indestructible", "shadow", "cant_be_blocked"})

WIN = 1e9               # what a won combat scores: more than anything else can add up to
IN_REACH = 7            # life at which the next blow could be the last: from there a creature may be thrown in its way
MAX_BLOCK_SIDE = 6      # attackers, and blockers, the block solver enumerates
MAX_ATTACKERS = 8       # creatures the attack chooser sends at most
MAX_ATTACKS = 4096      # attack assignments the chooser tries at most
CRACK_AT_WALKERS = 2    # creatures the crack-back sends at the attacker's planeswalkers at most

# Served creatures whose combat the model reads by name (the differential's pool holds them).
PINGS = {"Hired Claw": 1}           # damage to the defending player when its seat attacks with a Lizard, once a turn
STOPS_LIFE_GAIN = frozenset({"Sunspine Lynx"})  # "Players can't gain life" while it is on the battlefield

Attack = tuple[tuple[str, str], ...]
Blocks = tuple[tuple[str, str], ...]


@dataclass(frozen=True)
class Unit:
    """One creature, as the engine reads it when the snapshot is taken."""
    id: str
    seat: str                   # its controller
    power: int
    toughness: int
    damage: int                 # marked already
    keywords: frozenset         # those of KEYWORDS it has
    can_attack: bool            # CombatManager._can_attack for its controller, now
    can_block: bool             # in CombatManager._get_legal_blockers of its controller, now
    value: float                # what losing it costs (``worth.creature``)
    attacks_next_turn: bool = True  # no defender and no "can't attack": it may attack on its controller's turn
    lizard: bool = False        # a Lizard: its attack sets off its seat's pings
    ping: int = 0               # damage it deals the defending player when its seat attacks with a Lizard
    stops_gain: bool = False    # no player gains life while it is on the battlefield
    later: Optional[tuple] = None   # (power, toughness) on the next turn, when they differ from now
    leaves: bool = False        # no creature of its controller's by the next turn (warped, or a land for this turn only)
    gift: float = 0.0           # what attacking with it brings beside the fight, in the score's currency (``worth.gift``)

    @cached_property
    def fighter(self) -> tuple:
        """What its fights depend on: everything but its id and the solvers' fields."""
        return (self.seat, self.power, self.toughness, self.damage, self.keywords)

    @cached_property
    def kind(self) -> tuple:
        """Everything but its id: units of one kind are interchangeable."""
        return (self.fighter, self.value, self.can_attack, self.can_block, self.attacks_next_turn, self.lizard,
                self.ping, self.stops_gain, self.later, self.leaves, self.gift)


@dataclass(frozen=True)
class Snapshot:
    attacker: str               # the attacking seat
    defender: str
    units: tuple                # tuple[Unit, ...], battlefield order
    life: tuple                 # ((player id, life), ...)
    planeswalkers: tuple = ()   # ((id, controller seat, loyalty), ...)

    @cached_property
    def by_id(self) -> dict:
        return {u.id: u for u in self.units}

    @cached_property
    def defender_walkers(self) -> tuple:
        return tuple(pw for pw, seat, _ in self.planeswalkers if seat == self.defender)

    @cached_property
    def doomed(self) -> frozenset:
        """Creatures the check before combat damage kills."""
        return frozenset(u.id for u in self.units if _dies(u, u.damage))

    @cached_property
    def stoppers(self) -> tuple:
        """The creatures that stop life gain, alive before combat damage."""
        return tuple(u.id for u in self.units if u.stops_gain and u.id not in self.doomed)

    def ping(self, attacks) -> int:
        """The damage the attacking seat's pings deal the defender as ``attacks`` is declared."""
        by_id = self.by_id
        if not any(by_id[a].lizard for a, _ in attacks if a in by_id):
            return 0
        return sum(u.ping for u in self.units if u.seat == self.attacker and u.ping and u.id not in self.doomed)


@dataclass(frozen=True)
class Outcome:
    dead: frozenset             # creatures and planeswalkers that died
    damage: tuple               # ((creature id, damage), ...) marked on survivors, snapshot order
    life: tuple                 # ((player id, life), ...)
    loyalty: tuple              # ((planeswalker id, loyalty), ...)
    lost: frozenset             # players who were at 0 life or less at a state-based check
    snapshot: Snapshot = field(compare=False, repr=False)


Score = Callable[[Outcome, str], float]


# ---------------------------------------------------------------------------
# Reading the engine
# ---------------------------------------------------------------------------

def snapshot_of(game, attacking_seat: str) -> Snapshot:
    """The combat as the engine reads it now, with ``attacking_seat`` attacking."""
    from src.ai.mtg import worth

    state = game.state
    combat = game.combat_manager
    defender = next(pid for pid in state.players if pid != attacking_seat)
    legal_blockers = {pid: set(combat._get_legal_blockers(pid)) for pid in state.players}
    declared = bool(combat.combat_state.attackers)  # this combat's attack, and its triggers, are behind us
    units, walkers = [], []
    animated = worth.lands_animated(state)
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if is_creature(obj, state):
            power, toughness = get_power(obj, state), get_toughness(obj, state)
            keywords = {k for k in KEYWORDS if has_ability(obj, k, state)}
            if has_ability(obj, "unblockable", state):
                keywords.add("cant_be_blocked")
            units.append(Unit(
                id=oid, seat=obj.controller, power=power, toughness=toughness, damage=obj.state.damage,
                keywords=frozenset(keywords),
                can_attack=combat._can_attack(oid, obj.controller),
                can_block=oid in legal_blockers[obj.controller],
                value=worth.creature(obj, power, toughness, frozenset(keywords), state, oid in animated),
                attacks_next_turn=not (has_ability(obj, "defender", state) or has_ability(obj, "cant_attack", state)),
                lizard="Lizard" in obj.characteristics.subtypes,
                ping=_ping_left(state, obj, attacking_seat, declared),
                stops_gain=obj.name in STOPS_LIFE_GAIN,
                later=worth.after_this_turn(obj, power, toughness),
                leaves=oid in animated or is_warp_pending(obj),
                gift=0.0 if declared or obj.controller != attacking_seat else worth.gift(obj, state),
            ))
        elif is_planeswalker(obj):
            walkers.append((oid, obj.controller, get_loyalty(obj)))
    life = tuple((pid, player.life) for pid, player in state.players.items())
    return Snapshot(attacker=attacking_seat, defender=defender, units=tuple(units), life=life,
                    planeswalkers=tuple(walkers))


def _ping_left(state, obj, attacking_seat: str, declared: bool) -> int:
    """Hired Claw's ping, unless the attack is already declared or the Claw dealt it this turn
    (``hired_claw_setup``'s ``turn_data`` key); the defender's pings are its next turn's."""
    ping = PINGS.get(obj.name, 0)
    if ping and obj.controller == attacking_seat:
        fired = (getattr(state, "turn_data", None) or {}).get(f"hired_claw_attack:{obj.id}") == state.turn_number
        if declared or fired:
            return 0
    return ping


# ---------------------------------------------------------------------------
# Legality
# ---------------------------------------------------------------------------

def attack_targets(snapshot: Snapshot) -> tuple:
    """What a creature may attack: the defending player, then each planeswalker they control."""
    return (snapshot.defender, *snapshot.defender_walkers)


def attack_is_legal(snapshot: Snapshot, attacks: Attack) -> bool:
    """Each attacker is the attacking seat's, can attack and attacks once, at a legal target."""
    targets = set(attack_targets(snapshot))
    ids = [a for a, _ in attacks]
    if len(set(ids)) != len(ids):
        return False
    for attacker, target in attacks:
        unit = snapshot.by_id.get(attacker)
        if unit is None or unit.seat != snapshot.attacker or not unit.can_attack or target not in targets:
            return False
    return True


def may_block(snapshot: Snapshot, blocker: Unit, attacker: Unit) -> bool:
    """Whether ``blocker`` may block ``attacker`` (``_block_refusal`` and ``_get_legal_blockers``)."""
    if blocker.seat != snapshot.defender or not blocker.can_block:
        return False
    keywords = attacker.keywords
    if "cant_be_blocked" in keywords:
        return False
    if "flying" in keywords and not ("flying" in blocker.keywords or "reach" in blocker.keywords):
        return False
    if ("shadow" in keywords) != ("shadow" in blocker.keywords):
        return False
    return True


def blocks_are_legal(snapshot: Snapshot, attacks: Attack, blocks: Blocks) -> bool:
    """The whole assignment is one ``check_blocks`` accepts whole (menace counted),
    with each blocker blocking one attacker that attacks the defender or their planeswalker."""
    targets = set(attack_targets(snapshot))
    attacking = {a for a, target in attacks if target in targets}
    used, count = set(), Counter()
    for blocker, attacker in blocks:
        if blocker in used or attacker not in attacking or blocker not in snapshot.by_id:
            return False
        if not may_block(snapshot, snapshot.by_id[blocker], snapshot.by_id[attacker]):
            return False
        used.add(blocker)
        count[attacker] += 1
    return not any(n == 1 and "menace" in snapshot.by_id[a].keywords for a, n in count.items())


# ---------------------------------------------------------------------------
# resolve: the engine's combat
# ---------------------------------------------------------------------------

def resolve(snapshot: Snapshot, attacks: Attack, blocks: Blocks) -> Outcome:
    """The result the engine's combat gives for these declarations (module docstring, "resolve")."""
    by_id = snapshot.by_id
    blockers_of: dict = {}
    for b, a in blocks:
        blockers_of.setdefault(a, []).append(b)
    walkers = {pw for pw, _seat, _loy in snapshot.planeswalkers}
    fights = []
    for a, target in attacks:
        if a not in by_id:
            continue
        blockers = tuple(blockers_of.get(a, ()))
        fight = _fight(by_id[a].fighter, None if target in walkers else target,
                       tuple(by_id[b].fighter for b in blockers))
        fights.append((fight, (a, *blockers), target))
    return _compose(snapshot, fights)


def _dies(unit: Unit, damage: int) -> bool:
    return unit.toughness <= 0 or (damage >= unit.toughness and "indestructible" not in unit.keywords)


@dataclass(frozen=True)
class _Fight:
    """One attacker and its blockers fought alone, by position: 0 is the attacker, then each
    blocker in declaration order. Changes are per damage step: (first-strike step, regular step)."""
    first: bool                 # a creature in it has first strike or double strike
    dead: tuple                 # positions that die
    dead_first: tuple           # positions dead at the check after the first-strike step
    marks: tuple                # ((position, damage), ...) on survivors, nonzero
    life: tuple                 # ((seat, step-1 change, step-2 change), ...): damage to a player
    gain: tuple                 # ((seat, step-1 gain, step-2 gain), ...): lifelink, but on damage to a planeswalker
    walker: tuple               # damage to the planeswalker it attacks, per step
    walker_link: tuple          # lifelink the attacker's seat gains from that damage, per step


@lru_cache(maxsize=1 << 16)
def _fight(attacker: tuple, player: Optional[str], blockers: tuple) -> _Fight:
    """``attacker`` (a ``Unit.fighter``) attacks ``player``, or a planeswalker when ``player``
    is None, blocked by ``blockers`` in that order; ``CombatManager`` damage, step by step."""
    units = [Unit(str(i), f[0], f[1], f[2], f[3], f[4], False, False, 0.0) for i, f in enumerate((attacker, *blockers))]
    damage = [u.damage for u in units]
    alive = [not _dies(u, u.damage) for u in units]
    life: dict = {}
    gain: dict = {}
    walker, link = [0, 0], [0, 0]
    me = units[0]

    def deal(source: Unit, to: int, amount: int, step: int) -> None:
        """``to`` is a position, or -1 for the attacker's defender."""
        lifelink = "lifelink" in source.keywords
        if to < 0 and player is None:
            walker[step] += amount
            if lifelink:
                link[step] += amount
            return
        if to < 0:
            life.setdefault(player, [0, 0])[step] -= amount
        elif alive[to]:
            damage[to] += amount
            if "deathtouch" in source.keywords:
                damage[to] = max(damage[to], units[to].toughness)
        else:
            return
        if lifelink:
            gain.setdefault(source.seat, [0, 0])[step] += amount

    def strike(step: int, members: list) -> None:
        if members[0] and alive[0] and me.power > 0:
            if len(units) > 1:
                standing = [i for i in range(1, len(units)) if alive[i]]
                assignments = _divide(me, standing, units, damage)
            else:
                assignments = [(-1, me.power)]
            for to, amount in assignments:
                if amount > 0:
                    deal(me, to, amount, step)
        for i in range(1, len(units)):
            if members[i] and alive[i] and units[i].power > 0 and alive[0]:
                deal(units[i], 0, units[i].power, step)

    def check() -> None:
        for i, u in enumerate(units):
            if alive[i] and _dies(u, damage[i]):
                alive[i] = False

    strikes_first = [alive[i] and ("first_strike" in u.keywords or "double_strike" in u.keywords)
                     for i, u in enumerate(units)]
    if any(strikes_first):
        strike(0, strikes_first)
        check()
    dead_first = tuple(i for i in range(len(units)) if not alive[i] and not _dies(units[i], units[i].damage))
    strike(1, ["first_strike" not in u.keywords or "double_strike" in u.keywords for u in units])
    check()
    return _Fight(
        first=any(strikes_first),
        dead=tuple(i for i in range(len(units)) if not alive[i]),
        dead_first=dead_first,
        marks=tuple((i, damage[i]) for i in range(len(units)) if alive[i] and damage[i]),
        life=tuple((seat, d[0], d[1]) for seat, d in life.items()),
        gain=tuple((seat, g[0], g[1]) for seat, g in gain.items()),
        walker=tuple(walker), walker_link=tuple(link),
    )


def _divide(attacker: Unit, blockers: list, units: list, damage: list) -> list:
    """``CombatManager._damage_among`` with no order chosen: (blocker, amount) pairs, -1 being the defender."""
    lethal = [max(0, units[b].toughness - damage[b]) for b in blockers]
    if "deathtouch" in attacker.keywords:
        lethal = [min(need, 1) for need in lethal]
    worth = [0 if "indestructible" in units[b].keywords else max(0, units[b].power) + units[b].toughness for b in blockers]
    amounts = divide_damage(attacker.power, list(zip(lethal, worth)))
    spare = attacker.power - sum(amounts)
    if "trample" in attacker.keywords:
        return [*zip(blockers, amounts), (-1, spare)]
    if amounts:
        amounts[0] += spare
    return list(zip(blockers, amounts))


def _compose(snapshot: Snapshot, fights: list, also_dead: tuple = (), boost: int = 0,
             optimistic: bool = False) -> Outcome:
    """The whole combat from its fights, each ``(fight, ids by position, target)``, in declaration
    order: the attack's pings, then the steps' changes added up, with the checks before, between and
    after them.

    Every hit of a step at a planeswalker on the battlefield as the step began is dealt, with its
    lifelink; one at 0 loyalty dies at the check after the step. No lifelink gains while a creature
    that stops life gain was on the battlefield as the step began.

    The block solver's bound passes ``optimistic`` with ``also_dead`` (attackers not yet assigned,
    counted dead) and ``boost`` (life the defender could still gain, given before the first step);
    the attacker then gains no lifelink from damage to a planeswalker, which an attacker not yet
    assigned could have killed in the first-strike step, and, when a creature that stops life gain is
    on the battlefield, the attacker gains nothing and the defender all its lifelink, since one not yet
    assigned could die in the first-strike step."""
    life = dict(snapshot.life)
    defender = snapshot.defender
    ping = snapshot.ping([(ids[0], target) for _fight, ids, target in fights])
    if ping:
        life[defender] -= ping
    lost = {p for p, total in life.items() if total <= 0}
    if boost:
        life[defender] += boost
    dead = set(snapshot.doomed)
    dead.update(also_dead)
    marks: dict = {}
    first = False
    dead_first: set = set()
    for fight, ids, _target in fights:
        if fight.first:
            first = True
        for i in fight.dead:
            dead.add(ids[i])
        for i in fight.dead_first:
            dead_first.add(ids[i])
        for i, d in fight.marks:
            marks[ids[i]] = d
    stoppers = snapshot.stoppers
    # Whether lifelink gains in each step: no creature that stops it on the battlefield as the step began.
    gains = (not stoppers, not stoppers or all(u in dead_first for u in stoppers))
    walkers = snapshot.planeswalkers
    if walkers:
        loyalty = {pw: loy for pw, _seat, loy in walkers}
        alive = {pw for pw, loy in loyalty.items() if loy > 0}
    for step in (0, 1):
        for fight, ids, target in fights:
            for seat, d1, d2 in fight.life:
                if seat in life:        # not a planeswalker that has left: the attack on it goes nowhere
                    life[seat] += d2 if step else d1
            for seat, g1, g2 in fight.gain:
                g = g2 if step else g1
                if g and (gains[step] if not (optimistic and stoppers) else seat == defender):
                    life[seat] += g
            if walkers and target in alive and fight.walker[step]:
                loyalty[target] = max(0, loyalty[target] - fight.walker[step])
                if not optimistic and gains[step]:
                    life[snapshot.by_id[ids[0]].seat] += fight.walker_link[step]
        if step or first:
            for p, total in life.items():
                if total <= 0:
                    lost.add(p)
            if walkers:
                alive.difference_update([pw for pw in alive if loyalty[pw] <= 0])
    if walkers:
        dead.update(pw for pw in loyalty if pw not in alive)
    damage = []
    for u in snapshot.units:
        if u.id not in dead:
            d = marks.get(u.id, u.damage)
            if d:
                damage.append((u.id, d))
    return Outcome(
        dead=frozenset(dead),
        damage=tuple(damage),
        life=tuple((p, life[p]) for p, _ in snapshot.life),
        loyalty=tuple((pw, loyalty[pw]) for pw, _seat, _loy in walkers) if walkers else (),
        lost=frozenset(lost),
        snapshot=snapshot,
    )


# ---------------------------------------------------------------------------
# The default score
# ---------------------------------------------------------------------------

LIFE_SCALE = 40.0       # what the curved part of a life total is worth at most
LIFE_DECAY = 5.0        # the life at which that part's slope has fallen to 1/e of its slope at 0
LIFE_LINEAR = 0.1       # each point of life, however high
WALKER_BASE = 3.0       # a planeswalker on the battlefield
WALKER_LOYALTY = 1.0    # each loyalty counter on it


def life_value(life: int) -> float:
    """``LIFE_SCALE·(1 − e^(−life/LIFE_DECAY)) + LIFE_LINEAR·life``: a point of life is worth
    about 6.6 at 1 life, 3 at 5, 1.2 at 10 and 0.3 at 18."""
    return LIFE_SCALE * (1.0 - math.exp(-life / LIFE_DECAY)) + LIFE_LINEAR * life


def default_score(outcome: Outcome, seat: str) -> float:
    """How good ``outcome`` is for ``seat``.

    ``WIN`` when the opponent has lost and ``seat`` has not, ``-WIN`` the other
    way, 0 when both have. Otherwise, the value of ``seat``'s surviving creatures less the
    opponent's (a unit's ``value``), the same for
    planeswalkers (``WALKER_BASE`` plus ``WALKER_LOYALTY`` per loyalty), plus
    ``life_value(own life) − life_value(their life)``. The life term is small far from 0 and
    steep near it: the race-clock idea of ``docs/draft-door/games/mtg.md`` §2 (who is the
    beatdown is set by the clocks), so a few points matter at 4 life and little at 18. The
    score is antisymmetric: ``default_score(o, a) == -default_score(o, b)``.
    """
    snapshot = outcome.snapshot
    other = snapshot.defender if seat == snapshot.attacker else snapshot.attacker
    seat_lost, other_lost = seat in outcome.lost, other in outcome.lost
    if seat_lost or other_lost:
        return 0.0 if seat_lost and other_lost else (-WIN if seat_lost else WIN)
    total = 0.0
    dead = outcome.dead
    for unit in snapshot.units:
        if unit.id not in dead:
            total += unit.value if unit.seat == seat else -unit.value
    if snapshot.planeswalkers:
        loyalty = dict(outcome.loyalty)
        for pw, controller, _ in snapshot.planeswalkers:
            if pw not in dead:
                worth = WALKER_BASE + WALKER_LOYALTY * loyalty[pw]
                total += worth if controller == seat else -worth
    life = dict(outcome.life)
    return total + life_value(life[seat]) - life_value(life[other])


# ---------------------------------------------------------------------------
# The block solver
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class BlockPlan:
    blocks: Blocks
    outcome: Outcome
    score: float                # score(outcome, defender)
    cut: bool                   # more than 6 attackers or blockers: the 6-by-6 cut applied
    leaves: int                 # full assignments scored
    stopped: bool = False       # an assignment's score met the caller's ``stop``: the search ended there
    out_of_work: bool = False   # the attack chooser's work budget ran out: the search ended unfinished


@dataclass(frozen=True)
class _Group:
    """One way to block one attacker: blocker types in declaration order, and what it does."""
    types: tuple                # type indices, in declaration order
    counts: tuple               # ((type, how many), ...)
    used: tuple                 # how many of each type it uses, indexed by type
    dead: tuple                 # how many of each type die, indexed by type
    attacker_dies: bool
    defender_life: int          # change to the defender's life
    attacker_life: int          # change to the attacking seat's life
    loyalty: int                # loyalty lost by the planeswalker it attacks, negated (0 at the player)
    chump: bool                 # a blocker dies and the attacker lives
    fight: _Fight
    defender_loss: int = 0      # the defender's life lost to damage (negated)
    defender_gain: tuple = (0, 0)   # the defender's lifelink, per step
    attacker_gain: tuple = (0, 0)   # the attacking seat's lifelink, per step
    stopper: bool = False       # a creature in it stops life gain


def best_blocks(snapshot: Snapshot, attacks: Attack, score: Score = default_score) -> Blocks:
    """The defender's best block assignment against ``attacks`` (module docstring, "The solvers")."""
    return plan_blocks(snapshot, attacks, score).blocks


def plan_blocks(snapshot: Snapshot, attacks: Attack, score: Score = default_score) -> BlockPlan:
    return _BlockSolver(snapshot, score).plan(attacks)


MOST = 50_000
"""Block-search units (``_Work``) a search may spend that no smaller budget holds: the blocks, the answer to the empty
attack, what each blocker is worth. Under a second. Without it one attack among a dozen creatures a side took over a
minute, and a decision looks at a hundred positions."""


class _Work:
    """The block-search work of one search: each assignment scored and each branch bounded is a unit. One that spends
    ``MOST`` ends unfinished, with the best it has found. ``arm`` gives it ``limit`` units from then on instead (None: no
    end to either)."""

    def __init__(self, limit: Optional[int] = 0):
        self.spent = 0
        self.limit = limit
        self.armed = False
        self.until: Optional[int] = None if limit is None else MOST

    def arm(self) -> None:
        if self.limit is not None and not self.armed:
            self.armed = True
            self.until = self.spent + self.limit

    def charge(self) -> bool:
        """Count one unit; True once the budget is spent."""
        self.spent += 1
        return self.until is not None and self.spent > self.until

    @property
    def out(self) -> bool:
        return self.until is not None and self.spent >= self.until


class _BlockSolver:
    """Block search over one snapshot. It keeps each attacker's candidate groups, so the
    attack chooser asks it once per attack."""

    def __init__(self, snapshot: Snapshot, score: Score, work: Optional[_Work] = None):
        self.snapshot = snapshot
        self.score = score
        self.work = _Work() if work is None else work
        self.blockers = [u for u in snapshot.units if u.seat == snapshot.defender and u.can_block]
        kinds: dict = {}
        self.type_of = {u.id: kinds.setdefault(u.kind, len(kinds)) for u in snapshot.units}
        self.width = len(kinds)
        self.walkers = {pw for pw, _seat, _loy in snapshot.planeswalkers}
        self._groups: dict = {}
        self._ranks: dict = {}

    def plan(self, attacks: Attack, stop: Optional[Callable[[float], bool]] = None,
             value_only: bool = False, ranked: bool = False) -> BlockPlan:
        """The best assignment against ``attacks``; with ``stop``, the first whose score ``stop``
        takes (``BlockPlan.stopped``): the caller only needs to know that one exists. With
        ``value_only`` the score is exact but a tie may go to another assignment, so the bound
        also drops branches that could only tie. ``ranked`` looks at the best groups first even in
        a small search, so ``stop=lambda v: True`` gives a greedy reply."""
        snapshot, by_id, score = self.snapshot, self.snapshot.by_id, self.score
        targets = set(attack_targets(snapshot))
        relevant = [(a, t) for a, t in attacks if t in targets and a in by_id]
        chumps = self._chump_targets(relevant)
        cut = False
        if len(relevant) > MAX_BLOCK_SIDE:
            order = {a: i for i, (a, _) in enumerate(relevant)}
            relevant = sorted(relevant, key=lambda at: (-_danger(by_id[at[0]]), order[at[0]]))[:MAX_BLOCK_SIDE]
            cut = True
        blockers = [u for u in self.blockers if any(may_block(snapshot, u, by_id[a]) for a, _ in relevant)]
        if len(blockers) > MAX_BLOCK_SIDE:
            order = {u.id: i for i, u in enumerate(blockers)}
            keep = {u.id for u in sorted(blockers, key=lambda u: (-u.value, order[u.id]))[:MAX_BLOCK_SIDE]}
            blockers = [u for u in blockers if u.id in keep]
            cut = True
        allowed = frozenset(u.id for u in blockers)

        instances: dict = {}
        for u in blockers:
            instances.setdefault(self.type_of[u.id], []).append(u.id)
        remaining = {k: len(ids) for k, ids in instances.items()}
        # The most life the defender's blockers could gain, per blocker of each type, for the bound.
        link = {k: _danger(by_id[ids[0]]) if "lifelink" in by_id[ids[0]].keywords else 0
                for k, ids in instances.items()}
        # The most dangerous attackers first, so the bound tightens early; identical attackers at
        # one target sit together, so their groups can be taken in order.
        first_seen = {a: i for i, (a, _) in enumerate(relevant)}
        dfs_order = sorted(relevant, key=lambda at: (-_danger(by_id[at[0]]), self.type_of[at[0]], at[1],
                                                     first_seen[at[0]]))
        n = len(dfs_order)
        twin = [i > 0 and self.type_of[a] == self.type_of[dfs_order[i - 1][0]] and t == dfs_order[i - 1][1]
                for i, (a, t) in enumerate(dfs_order)]
        canon = [[g for g in self._candidates(a, t, allowed) if t in chumps or not g.chump] for a, t in dfs_order]
        # Attackers that are not blocked here (the cut) fight unblocked in every assignment.
        in_search = {a for a, _ in relevant}
        unblocked_by = {a: self._open(a, t) for a, t in attacks if a in by_id and a not in in_search}
        declared = [a for a, _ in attacks]

        # A large search looks at each attacker's best groups first (by that fight alone) and
        # drops a branch whose best possible end scores below the best found.
        search = n > 1 and math.prod(len(c) for c in canon) > _SMALL_SEARCH
        if search or ranked:
            groups = [self._ranked(a, t, allowed, t in chumps, canon[i]) for i, (a, t) in enumerate(dfs_order)]
        else:
            groups = [list(enumerate(c)) for c in canon]

        best: list = []          # [score, blockers used, enumeration key, blocks, outcome]
        chosen: list = [None] * n
        counts = {"leaves": 0, "stopped": False, "out": False}
        work = self.work

        def assigned(upto: int) -> tuple:
            """The fights so far, in declaration order (the order the engine deals damage in)."""
            taken = dict.fromkeys(instances, 0)
            by_attacker, pairs, used = dict(unblocked_by), {}, 0
            for (a, t), (_j, g) in zip(dfs_order[:upto], chosen[:upto]):
                ids = []
                for k in g.types:
                    ids.append(instances[k][taken[k]])
                    taken[k] += 1
                by_attacker[a] = (g.fight, (a, *ids), t)
                pairs[a] = ids
                used += len(ids)
            return [by_attacker[a] for a in declared if a in by_attacker], pairs, used

        def leaf() -> None:
            counts["leaves"] += 1
            if work.charge():
                counts["out"] = True
            fights, pairs, used = assigned(n)
            outcome = _compose(snapshot, fights)
            value = score(outcome, snapshot.defender)
            key = tuple(j for j, _g in chosen)
            if not best or (_above(value, best[0]) if value_only else _better(value, used, best[0], best[1]) or (
                    _close(value, best[0]) and used == best[1] and key < best[2])):
                best[:] = [value, used, key, tuple((b, a) for a, _ in relevant for b in pairs.get(a, ())), outcome]
            if stop is not None and stop(value):
                counts["stopped"] = True

        def hopeless(i: int) -> bool:
            """No end of this branch beats the best found: its bound is below the best, or ties it
            and would lose the tie (it already uses more blockers, or as many with a later key)."""
            if work.charge():
                counts["out"] = True
                return True
            fights, _pairs, used = assigned(i)
            boost = sum(remaining[k] * link[k] for k in remaining)
            bound = score(_compose(snapshot, fights, tuple(a for a, _ in dfs_order[i:]), boost, optimistic=True),
                          snapshot.defender)
            if not _close(bound, best[0]):
                return bound < best[0]
            if value_only:
                return True
            key = tuple(j for j, _g in chosen[:i])
            return used > best[1] or (used == best[1] and key > best[2][:i])

        def dfs(i: int) -> None:
            if i == n:
                leaf()
                return
            if search and i and best and hopeless(i):
                return
            for j, g in groups[i]:
                if twin[i] and j < chosen[i - 1][0]:
                    continue
                if any(remaining.get(k, 0) < c for k, c in g.counts):
                    continue
                for k, c in g.counts:
                    remaining[k] -= c
                chosen[i] = (j, g)
                dfs(i + 1)
                for k, c in g.counts:
                    remaining[k] += c
                if counts["stopped"] or counts["out"]:
                    return

        dfs(0)
        return BlockPlan(blocks=best[3], outcome=best[4], score=best[0], cut=cut, leaves=counts["leaves"],
                         stopped=bool(counts["stopped"]), out_of_work=bool(counts["out"]))

    def _open(self, attacker: str, target: str) -> tuple:
        """``attacker`` unblocked, as ``_compose`` takes a fight."""
        return (_fight(self.snapshot.by_id[attacker].fighter, None if target in self.walkers else target, ()),
                (attacker,), target)

    def _ranked(self, attacker: str, target: str, allowed: frozenset, chumps: bool, groups: list) -> list:
        """``(index, group)`` pairs, best first for the defender by the fight alone."""
        key = (attacker, target, allowed, chumps)
        if key not in self._ranks:
            instances: dict = {}
            for b in self.blockers:
                if b.id in allowed:
                    instances.setdefault(self.type_of[b.id], []).append(b.id)
            worth = []
            for g in groups:
                taken: Counter = Counter()
                ids = []
                for k in g.types:
                    ids.append(instances[k][taken[k]])
                    taken[k] += 1
                worth.append(self.score(_compose(self.snapshot, [(g.fight, (attacker, *ids), target)]),
                                        self.snapshot.defender))
            self._ranks[key] = [(j, groups[j]) for j in sorted(range(len(groups)), key=lambda j: (-worth[j], j))]
        return self._ranks[key]

    def _chump_targets(self, relevant: list) -> frozenset:
        """The targets whose attackers a chump may block: all of them when the attackers on the
        player could leave the defender at ``IN_REACH`` life or less, else each planeswalker whose
        attackers could deal its loyalty or more. Whether the life is worth the creature is the score's to say."""
        snapshot = self.snapshot
        reach: Counter = Counter()
        for a, t in relevant:
            reach[t] += _danger(snapshot.by_id[a])
        if reach[snapshot.defender] + snapshot.ping(relevant) >= dict(snapshot.life)[snapshot.defender] - IN_REACH:
            return frozenset(t for _a, t in relevant)
        loyalty = {pw: loy for pw, _seat, loy in snapshot.planeswalkers}
        return frozenset(t for t, dealt in reach.items() if t in loyalty and dealt >= loyalty[t])

    def _candidates(self, attacker: str, target: str, allowed: frozenset) -> list:
        key = (attacker, target, allowed)
        if key not in self._groups:
            self._groups[key] = self._build_groups(attacker, target, allowed)
        return self._groups[key]

    def _build_groups(self, attacker: str, target: str, allowed: frozenset) -> list:
        snapshot, by_id = self.snapshot, self.snapshot.by_id
        unit = by_id[attacker]
        player = None if target in self.walkers else target
        legal = [b for b in self.blockers if b.id in allowed and may_block(snapshot, b, unit)]
        pool = Counter(self.type_of[b.id] for b in legal)
        fighter_of = {self.type_of[b.id]: b.fighter for b in legal}
        stoppers = {self.type_of[b.id]: b.stops_gain for b in legal}
        groups: list = []
        for size in range(len(legal) + 1):
            if size == 1 and "menace" in unit.keywords:
                continue
            for multiset in itertools.combinations_with_replacement(sorted(pool), size):
                counts = Counter(multiset)
                if any(counts[k] > pool[k] for k in counts):
                    continue
                fight = _fight(unit.fighter, player, tuple(fighter_of[k] for k in multiset))
                used, dead = [0] * self.width, [0] * self.width
                for k in multiset:
                    used[k] += 1
                for i in fight.dead:
                    if i:
                        dead[multiset[i - 1]] += 1
                loss = {seat: d1 + d2 for seat, d1, d2 in fight.life}
                gain = {seat: (g1, g2) for seat, g1, g2 in fight.gain}
                d_gain = gain.get(snapshot.defender, (0, 0))
                a_gain = tuple(x + y for x, y in zip(gain.get(snapshot.attacker, (0, 0)), fight.walker_link))
                attacker_dies = 0 in fight.dead
                groups.append(_Group(
                    types=multiset, counts=tuple(sorted(counts.items())), used=tuple(used), dead=tuple(dead),
                    attacker_dies=attacker_dies,
                    defender_life=loss.get(snapshot.defender, 0) + sum(d_gain),
                    attacker_life=loss.get(snapshot.attacker, 0) + sum(a_gain),
                    loyalty=-sum(fight.walker), chump=any(dead) and not attacker_dies, fight=fight,
                    defender_loss=loss.get(snapshot.defender, 0), defender_gain=d_gain, attacker_gain=a_gain,
                    stopper=unit.stops_gain or any(stoppers[k] for k in multiset),
                ))
        # Groups come smallest first, so a group is only ever dominated by one already kept.
        stepwise = bool(snapshot.stoppers)
        kept: list = []
        for g in groups:
            if any(_dominates(h, g, stepwise) for h in kept):
                continue
            kept.append(g)
        return kept


def _danger(unit: Unit) -> int:
    return max(0, unit.power) * (2 if "double_strike" in unit.keywords else 1)


def _dominates(h: _Group, g: _Group, stepwise: bool = False) -> bool:
    """Whether group ``h``, with some of ``g``'s blockers, does at least as well for the defender.

    ``stepwise``, when a creature that stops life gain is on the battlefield: lifelink may count in one
    step and not the other, so the life lost to damage and each step's lifelink are compared apart, and a
    group with such a creature in it (whose death lets life be gained) neither dominates nor is dominated."""
    if stepwise:
        if h.stopper or g.stopper:
            return False
        life = (h.defender_loss >= g.defender_loss
                and all(x >= y for x, y in zip(h.defender_gain, g.defender_gain))
                and all(x <= y for x, y in zip(h.attacker_gain, g.attacker_gain)))
    else:
        life = h.defender_life >= g.defender_life and h.attacker_life <= g.attacker_life
    return (
        life
        and (h.attacker_dies or not g.attacker_dies)
        and h.loyalty >= g.loyalty
        and all(x <= y for x, y in zip(h.used, g.used))
        and all(x <= y for x, y in zip(h.dead, g.dead))
    )


_SMALL_SEARCH = 64      # assignments below which the block search runs plain


def _ANY(_value: float) -> bool:
    return True


def _below(value: float, floor: float) -> bool:
    return value < floor and not _close(value, floor)


def _above(value: float, ceiling: float) -> bool:
    return value > ceiling and not _close(value, ceiling)


def _better(value: float, used: int, best_value: float, best_used: int) -> bool:
    """A higher score; on a tie (within float noise), fewer creatures used. A full tie keeps the earlier."""
    if not _close(value, best_value):
        return value > best_value
    return used < best_used


def _close(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-9)


# ---------------------------------------------------------------------------
# The attack chooser
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class AttackPlan:
    attacks: Attack
    blocks: Blocks              # the defender's reply
    outcome: Outcome
    value: float                # the attack's score for the attacker and its gifts, less the crack-back's loss
    crack_back: Optional[tuple]  # (attacks, blocks, outcome) of the defender's next attack, if any
    tried: int                  # attack assignments enumerated
    solved: int                 # of those, the ones whose blocks were searched
    crack_backs: int            # crack-backs searched
    held: tuple                 # creatures able to attack left out by the 8-creature cut
    work: int = 0               # block-search units spent (``_Work``)
    budget_out: bool = False    # the work budget ended the search: attacks after it were not solved
    stay: float = 0.0           # the empty attack's value, crack-back included


WORK = 6000
"""Block-search units (``_Work``) ``plan_attack`` may spend once the empty attack is solved. Set so that the 30 worst-case positions of ``tests/ai/mtg/test_combat_time.py`` (8 attackers
and a planeswalker against 6 blockers) answer within PLAN §1.4's 1 s at p95 on the reference machine, with room
for a slower thread: see that test and MTG-11's report, step 2."""


def best_attack(snapshot: Snapshot, score: Score = default_score, work: Optional[int] = WORK) -> Attack:
    """The attacker's best attack (module docstring, "The solvers")."""
    return plan_attack(snapshot, score, work).attacks


def plan_attack(snapshot: Snapshot, score: Score = default_score, work: Optional[int] = WORK) -> AttackPlan:
    """``best_attack`` with what it found.

    The search is minimax with alpha-beta cutoffs, which needs a zero-sum score
    (``score(o, attacker) == -score(o, defender)``, as ``default_score`` is). An attack is dropped,
    unsolved or part-solved, once it cannot beat the best found (a tie counts when it would lose
    the tie): any reply the defender has bounds it, so its unblocked result and the defender's
    greedy reply (each attacker's best group alone, in turn) bound it, and attacks are tried
    best bound first; so does the crack-back of the defender's creatures no attacker here can kill, against an attacker
    that lost nothing and gained all its lifelink; and so does any reply or crack-back the search
    meets. The empty attack goes first, since it wins every tie.

    The budget. The empty attack is solved in full, crack-back included (up to ``MOST``). After it, the search spends at most
    ``work`` block-search units (None: no limit), on attacks in ceiling order, so a lethal one (its ceiling a
    win) comes first: once they are spent, no further attack is tried, and an attack whose reply, doom bound or
    crack-back was cut short is dropped. Every attack solved within the budget, a lethal one included, stays a
    candidate. What it gives up: an attack later in the order (a lower ceiling) that would have scored better
    than the best found; the plan says so (``budget_out``)."""
    able = [u for u in snapshot.units if u.seat == snapshot.attacker and u.can_attack]
    held: tuple = ()
    if len(able) > MAX_ATTACKERS:
        place = {u.id: i for i, u in enumerate(able)}
        keep = {u.id for u in sorted(able, key=lambda u: (-u.power, place[u.id]))[:MAX_ATTACKERS]}
        held = tuple(u.id for u in able if u.id not in keep)
        able = [u for u in able if u.id in keep]
    budget, spare = _Work(work), _Work(None if work is None else 0)
    solver = _BlockSolver(snapshot, score, budget)
    assignments = list(itertools.islice(
        _attack_assignments([u.id for u in able], attack_targets(snapshot)), MAX_ATTACKS))
    gifts = [sum(snapshot.by_id[a].gift for a, _ in attacks) for attacks in assignments]
    unblocked = [resolve(snapshot, attacks, ()) for attacks in assignments]
    # Each attack is worth no more than what the defender's greedy reply leaves it.
    ceiling = [min(score(outcome, snapshot.attacker),
                   score(solver.plan(attacks, stop=_ANY, value_only=True, ranked=True).outcome, snapshot.attacker)) + extra
               for attacks, outcome, extra in zip(assignments, unblocked, gifts)]
    order = [0] + sorted(range(1, len(assignments)), key=lambda i: (-ceiling[i], len(assignments[i]), i))
    best: Optional[tuple] = None     # (value, size, index, reply, crack)
    solved = crack_backs = 0
    for index in order:
        attacks = assignments[index]
        size, extra = len(attacks), gifts[index]
        cannot = None
        if best is not None:
            if _below(ceiling[index], best[0]):
                break
            budget.arm()
            if budget.out:
                break
            loses_ties = not (size < best[1] or (size == best[1] and index < best[2]))

            def cannot(value: float, alpha: float = best[0] - extra, strict: bool = loses_ties) -> bool:
                return _below(value, alpha) or (strict and _close(value, alpha))

            if cannot(ceiling[index] - extra):
                continue
            doom = _doom_bound(snapshot, attacks, unblocked[index], score, budget)
            if doom is _OUT:
                break
            if doom is not None and cannot(doom):
                continue
        solved += 1
        reply = solver.plan(attacks, stop=None if cannot is None else (lambda v, c=cannot: c(-v)))
        if reply.out_of_work:
            break
        if reply.stopped:
            continue
        value = score(reply.outcome, snapshot.attacker)
        if cannot is not None and cannot(value):
            continue
        crack = None
        if not reply.outcome.lost:
            crack_backs += 1
            found = _aftermath(snapshot, attacks, reply.outcome, score, cannot, budget, spare)
            if type(found) is tuple:
                value, crack = found
                if reply.blocks and not unblocked[index].lost:      # or they keep everything for the strike back
                    crack_backs += 1
                    found = _aftermath(snapshot, attacks, unblocked[index], score, cannot, budget, spare)
                    if type(found) is tuple:
                        value = min(value, found[0])
            if found is _OUT:
                break
            if found is _PRUNED or cannot is not None and cannot(value):
                continue
        value += extra
        if best is None:
            stay = value
        if best is None or _better(value, size, best[0], best[1]) or (
                _close(value, best[0]) and size == best[1] and index < best[2]):
            best = (value, size, index, reply, crack)
    value, _size, index, reply, crack = best
    return AttackPlan(attacks=assignments[index], blocks=reply.blocks, outcome=reply.outcome, value=value,
                      crack_back=crack, tried=len(assignments), solved=solved, crack_backs=crack_backs, held=held,
                      work=budget.spent, budget_out=budget.out, stay=stay)


def _doom_bound(snapshot: Snapshot, attacks: Attack, unblocked: Outcome, score: Score,
                work: Optional[_Work] = None):
    """At most what the crack-back leaves the attacker, whatever the defender blocks (a monotone,
    zero-sum score): every defender creature that no attacker here can kill attacks the player,
    against the attacker with nothing lost, all its lifelink gained and the defender's life and
    loyalty at their unblocked lowest. None when the attack may end the game or nothing attacks back;
    ``_OUT`` when the work budget ran out first."""
    if unblocked.lost:
        return None
    attackers = [snapshot.by_id[a] for a, _ in attacks]
    may_die = {u.id for u in snapshot.units if u.seat == snapshot.defender and u.can_block
               and any(may_block(snapshot, u, x) and _can_kill(x, u) for x in attackers)}
    gain = sum(_danger(x) for x in attackers if "lifelink" in x.keywords)
    start = dict(snapshot.life)
    life = tuple((p, start[p] + gain if p == snapshot.attacker else total) for p, total in unblocked.life)
    nxt = _next_turn(snapshot, attacks, unblocked)
    nxt = replace(nxt, units=tuple(u for u in nxt.units if u.id not in may_die), life=life)
    back = tuple((u.id, nxt.defender) for u in nxt.units if u.seat == nxt.attacker and u.can_attack and u.power > 0)
    if not back:
        return None
    plan = _BlockSolver(nxt, score, work).plan(back, value_only=True)
    return _OUT if plan.out_of_work else plan.score


def _can_kill(attacker: Unit, blocker: Unit) -> bool:
    """Whether ``attacker`` could kill ``blocker`` blocking it alone."""
    if attacker.power <= 0 or "indestructible" in blocker.keywords:
        return False
    return "deathtouch" in attacker.keywords or _danger(attacker) >= blocker.toughness - blocker.damage


def _attack_assignments(attackers: list, targets: tuple) -> Iterator[Attack]:
    """Every attack, in a stable order: fewer attackers at a planeswalker first, then fewer attackers."""
    player, walkers = targets[0], targets[1:]
    n = len(attackers)
    for at_walkers in range(n + 1 if walkers else 1):
        for size in range(at_walkers, n + 1):
            for chosen in itertools.combinations(range(n), size):
                for on_walkers in itertools.combinations(chosen, at_walkers):
                    for picks in itertools.product(walkers, repeat=at_walkers):
                        where = dict(zip(on_walkers, picks))
                        yield tuple((attackers[i], where.get(i, player)) for i in chosen)


def _next_turn(snapshot: Snapshot, attacks: Attack, outcome: Outcome) -> Snapshot:
    """The defender's next turn after this combat: its survivors attack, damage gone; the
    attacker's survivors that stayed untapped block."""
    attacked = {a for a, _ in attacks}
    units = []
    for u in snapshot.units:
        if u.id in outcome.dead:
            continue
        power, toughness = u.later or (u.power, u.toughness)
        if u.seat == snapshot.defender:
            attacks_too, blocks_too = u.attacks_next_turn and not u.leaves, u.can_block
        else:
            attacks_too = False
            blocks_too = u.can_block and not u.leaves and (u.id not in attacked or "vigilance" in u.keywords)
        units.append(replace(u, power=power, toughness=toughness, later=None, damage=0, can_attack=attacks_too,
                             can_block=blocks_too))
    loyalty = dict(outcome.loyalty)
    walkers = tuple((pw, seat, loyalty[pw]) for pw, seat, _ in snapshot.planeswalkers if pw not in outcome.dead)
    return Snapshot(attacker=snapshot.defender, defender=snapshot.attacker, units=tuple(units),
                    life=outcome.life, planeswalkers=walkers)


_PRUNED = object()
_OUT = object()


def _crack_back(snapshot: Snapshot, score: Score, prune: Optional[Callable[[float], bool]], ceiling: float,
                work: Optional[_Work] = None):
    """The defender's best next attack (``snapshot.attacker``'s), with no further turn;
    ``snapshot.defender``, who attacked this turn, blocks by ``plan_blocks``.

    Returns ``(value, attacks, blocks, outcome)`` for the attack that takes the old attacker's
    score lowest, when that is below ``ceiling`` (its score before the crack-back); None when no
    attack lowers it; ``_PRUNED`` as soon as one gives a value ``prune`` takes; ``_OUT`` when the work
    budget ran out first and ``prune`` waits for the answer (without it, the lowest found so far stands). A creature no
    blocker can stop always attacks, one with no power never does, and the rest are tried in every
    subset (the 8 with the most power; with a score that ``sorts`` fewer: all, all but one, none), the biggest first. Each attacks the player, or, when the old
    attacker has planeswalkers, at most ``CRACK_AT_WALKERS`` of them attack its planeswalkers
    (``_crack_assignments``). A score that does not look so far (``strikes_back`` false) sees none."""
    if not getattr(score, "strikes_back", True):
        return None
    blockers = [u for u in snapshot.units if u.seat == snapshot.defender and u.can_block]
    able = [u for u in snapshot.units if u.seat == snapshot.attacker and u.can_attack and u.power > 0]
    if not able:
        return None
    free = {u.id for u in able if not any(may_block(snapshot, b, u) for b in blockers)}
    contested = [u for u in able if u.id not in free]
    if len(contested) > MAX_ATTACKERS:
        order = {u.id: i for i, u in enumerate(contested)}
        contested = sorted(contested, key=lambda u: (-u.power, order[u.id]))[:MAX_ATTACKERS]
        contested.sort(key=lambda u: order[u.id])
    solver = _BlockSolver(snapshot, score, work)
    walkers = snapshot.defender_walkers
    best = None
    sizes = list(range(len(contested), -1, -1))
    for size in sizes if len(contested) <= getattr(score, "sorts", MAX_ATTACKERS) else [*sizes[:2], 0]:
        for subset in itertools.combinations(contested, size):
            chosen = free | {u.id for u in subset}
            sent = [u.id for u in snapshot.units if u.id in chosen]
            for attacks in _crack_assignments(sent, snapshot.defender, walkers):
                reply = solver.plan(attacks, stop=lambda v, c=ceiling: not _below(v, c), value_only=True)
                if reply.out_of_work:
                    return best if prune is None else _OUT
                if reply.stopped or not _below(reply.score, ceiling):
                    continue
                ceiling = reply.score
                best = (reply.score, attacks, reply.blocks, reply.outcome)
                if prune is not None and prune(reply.score):
                    return _PRUNED
                if snapshot.defender in reply.outcome.lost:
                    return best         # nothing scores lower than losing
    return best


def _aftermath(snapshot: Snapshot, attacks: Attack, outcome: Outcome, score: Score, prune: Optional[Callable[[float], bool]],
               work: _Work, spare: _Work):
    """``(value, crack)`` of one reply to an attack: what the next attack back leaves the attacker, and that attack as
    ``AttackPlan.crack_back`` has it; or ``_PRUNED`` or ``_OUT`` as ``_crack_back`` has them."""
    after, value = _next_turn(snapshot, attacks, outcome), score(outcome, snapshot.attacker)
    found = _crack_back(after, score, prune, value, work)
    if found is _OUT or found is _PRUNED:
        return found
    if found is not None and snapshot.attacker in found[-1].lost:
        return found[0], found[1:]
    return (value if found is None else found[0]) - _margin(after, score, spare), found and found[1:]


def _margin(snapshot: Snapshot, score: Score, work: _Work) -> float:
    """``score.thin`` for each blocker the old attacker could not do without in the next attack: one removal spell on it
    and the match is lost. For an attacker who lives through it with all of them. Only an attack that kills counts, so
    each is dropped at the first blocks that hold it: asked for the worst they could do instead, one full board took minutes.
    Nor is a creature sent at a planeswalker any help in that: with one on each side it was a minute again.
    A blocker nobody has shown to be needed when ``work`` runs out counts as one that is not."""
    thin = getattr(score, "thin", 0.0)
    power = sum(u.power * (2 if "double_strike" in u.keywords else 1) + u.ping
                for u in snapshot.units if u.seat == snapshot.attacker and u.can_attack)
    if not thin or power < dict(snapshot.life)[snapshot.defender]:
        return 0.0
    needed = 0
    for blocker in snapshot.units:
        if blocker.seat == snapshot.defender and blocker.can_block:
            short = replace(snapshot, units=tuple(u for u in snapshot.units if u.id != blocker.id), planeswalkers=())
            found = _crack_back(short, score, None, score.lost, work)
            needed += found is not None and snapshot.defender in found[-1].lost
    return thin * needed


def _crack_assignments(sent: list, player: str, walkers: tuple) -> Iterator[Attack]:
    """``sent`` (battlefield order) at ``player``, then with 1 to ``CRACK_AT_WALKERS`` of them at the
    planeswalkers ``walkers``, in a stable order."""
    yield tuple((a, player) for a in sent)
    if not walkers:
        return
    for k in range(1, min(CRACK_AT_WALKERS, len(sent)) + 1):
        for at in itertools.combinations(range(len(sent)), k):
            for picks in itertools.product(walkers, repeat=k):
                where = dict(zip(at, picks))
                yield tuple((a, where.get(i, player)) for i, a in enumerate(sent))
