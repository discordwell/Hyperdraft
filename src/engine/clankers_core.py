"""Clankers as rules-as-data: plain state, card effects as data, one resolver.

A game is a `State` of plain values. A card is a frozen `Card` record whose
effects are frozen `Effect` records; no card is a function. One resolver
(`_resolve`) runs every effect, and `rules_text` renders a card's text from the
same records, so the text cannot drift from what the card does.

The calls a caller uses:

- `new_game(seed, seats)` deals a game and runs it to the first decision.
- `pending(state)` is whose decision it is and of which kind (refill, main,
  attack, block, choice), or None once the game is over.
- `legal_actions(state, seat)` lists every action that seat can take, and the
  ones it cannot take with the reason. It changes nothing.
- `apply(state, action)` takes one enabled action and runs the game on to the
  next decision, or refuses with the reason and changes nothing.
- `clone`, `to_json`, `digest`, `outcome`, `price`, `effective_power`,
  `effective_integrity`, `rules_text`, `reminder_text`.

Triggers resolve right after the step that caused them. A step's triggers are
ordered by their source: the active seat's first, then by object id number,
then by the effect's place on its card; the triggers of a later step wait behind
those of an earlier one. What a trigger causes is settled (lethal damage checked,
its own triggers resolved) before the next waiting trigger resolves. The waiting
triggers are in the state (`state.waiting`), as plain records.

Rules CLK-4 adds (rows 23 to 36 of its brief; CLK-11's manual reads them here):

- 23. A choice asked while an effect resolves stops the game: `pending` is
  `Pending(seat, "choice")` for the controller of the card that asks, whose turn
  it may not be. `legal_actions` lists one `choose` action per option; cards in a
  hand, a scrap heap or a library are one option per name, cards on a floor one
  per object. Waiting triggers stay queued and nothing automatic runs until the
  answer, which finishes the effect, then the waiting triggers, then the turn.
  A choice with one option is made without asking; one with none does nothing.
- 24. "Whenever you play a transient" is one moment: the Transient's effects
  resolve, it goes to the scrap heap, then the triggers of its controller's Core
  and floor (attached or solo) queue. It never counts itself in the heap.
- 25. Phase moments run only the active seat's Core and floor. Start of Boot:
  after the ready and the compute. Start of Reassemble: on entering it, after
  combat or its skip. End of your turn: a step after Reassemble and before
  Cleanup, so it reads this turn's play counts. A moment with no trigger writes
  no event.
- 26. Self-Mobile: a solo part is a 1/1 plus its own bonuses (ready or not);
  attached, it gives its bonuses to its host as any part does.
- 27. Once each turn: each object's effect triggers at most once a turn; the
  count resets at Cleanup and when the object leaves the floor.
- 28. "Your first transient each turn" as a trigger is true for the play that
  made the count 1; as a price it reads 0, since the card is not played yet.
- 29. A part's bonus until end of turn adds to what it gives its host, or to
  itself while solo. Integrity bonuses count; when one ends at Cleanup, a host
  whose damage now reaches its integrity is destroyed (damage stays).
- 30. A lock on a seat keeps its add-ons (attached or solo) exhausted at its
  next Boot, which readies everything else and uses the lock up. Two locks in
  one attack are one.
- 31. A discount on "the next transient you play this turn" shows in the price,
  is used up by the next such play whatever its price, and ends at Cleanup.
- 32. A play's scrap cost is checked after its compute and before its targets,
  and paid with the compute.
- 33. Scry N: its controller looks at the top N cards (fewer if the library is
  shorter; none asks nothing), keeps any on top in the order chosen (top first)
  and puts the rest into the scrap heap. Orders that read the same by name are
  one option.
- 34. A part's triggered and activated abilities work exhausted or ready, but
  armor works only ready. An exhausted add-on keeps its bonuses and statics
  (row 51).
- 35. The verbs CLK-4 adds write their effect event only when they change the
  state: a false condition, a declined "may", a pick with nothing to pick, a
  second lock and a heal of an undamaged chassis write none. A scry writes one
  whenever it looked at a card. CLK-3's verbs write it before they act.
- 36. A game that ends clears the waiting triggers and the waiting choice. A
  Core at 0 ends the game even while a choice waits.

Rules CLK-5 adds (rows 37 to 50 of its brief):

- 37. Synchronize: while you control SYNCHRONIZE_MIN to SYNCHRONIZE_MAX (2 or
  3) chassis with Synchronize, each has +1 power. Only chassis on its
  controller's floor count; a solo part is not a chassis.
- 38. The same window gates the statics that name it (Affinity Coil, Iron
  Cluster, Hum-Swarm Alpha). A host bonus with a keyword condition (Hum-Lance,
  Tinker's Frame) and a bonus until end of turn (Swarm Surge) are not gated. The
  count is read whenever numbers are read, so a fourth Synchronize chassis
  switches every gated bonus off at once, and a unit only a gated integrity
  bonus kept alive is destroyed in the next pass of the same state check.
- 39. An exhausted add-on gives its static to "yours" as a ready one does (row 51).
- 40. A solo Self-Mobile add-on keeps its own bonuses when exhausted (row 26):
  an attacker is exhausted before it deals its damage.
- 41. "If you control another chassis" counts the chassis on its controller's
  floor but the card itself; "3 or more chassis" counts all of them.
- 42. "Whenever a part is attached to one of your chassis" runs from its
  controller's Core and floor on every attach: played onto a chassis, attached
  from solo, moved by Modular, or attached by an effect. "Whenever a part is
  attached to this" takes any part. "Whenever its host attacks and isn't
  blocked" queues once the combat damage is dealt, for each attacker with no
  blocker; what that damage destroyed triggers after it.
- 43. "Whenever you play a chassis" queues after the chassis entered and its
  own enter triggers queued; "your first chassis each turn" reads the play
  count as row 28 does. A chassis put onto the floor by an effect is not
  played. A counter stays while its card is on the floor.
- 44. Attach as an effect is a choice (row 23): one option per solo part of
  yours and chassis of yours with room for it; "you may" puts "Attach nothing"
  first, "if you can" has no such option, and "another" leaves the card itself
  out. The attach is a real attach, so every attach trigger fires.
- 45. Returning a chassis from the floor to its owner's hand resets it as
  leaving the floor does (damage, counters, bonuses until end of turn, once
  each turn). Its parts stay on the floor, solo, ready or exhausted as they
  were. Nothing is destroyed.
- 46. A bonus to each chassis of yours reaches the matching chassis on its
  controller's floor when it resolves; one that enters later gets nothing.
- 47. "It" in a chassis-enters trigger is the chassis that entered. A printed
  cost condition reads the printed cost, not the price paid.
- 48. "While its host has Synchronize" reads the host's keywords; a solo part
  has no host.
- 49. Gaining scrap never asks: no effect that gains scrap is a "may".
- 50. Card names are unique across the catalog: the add-on the old engine also
  named Affection.exe is Affection Module.

Rules CLK-6 adds (rows 51 to 70 of its brief):

- 51. An exhausted add-on keeps its bonuses and statics. Exhausted, a part gives
  no armor and cannot pay a cost that exhausts it. Armor stays automatic, so it
  can only help its host: exhausting an add-on never lowers a unit's numbers.
- 52. "You control N or more exhausted add-ons" counts the add-ons on its
  controller's floor, solo or attached. "N or more add-ons attached to its host
  are exhausted" counts its host's, itself included. Both are read when the
  effect resolves, or whenever numbers are read for a static.
- 53. Your Core gains integrity up to its printed integrity, never above; the
  effect writes its event only when integrity rises.
- 54. "Whenever its host blocks" queues when the defender confirms its blocks,
  once for each part of each blocking chassis, as one step, and resolves before
  the damage. A solo part has no host.
- 55. "Prevent the next N damage that would be dealt to its host this combat" is
  held by the part and ends at end of combat. It applies after shield counters
  and before armor, so ready armor is spent only on what is left.
- 56. A unit that "can't attack" (a static on it, or a mark until the end of its
  controller's next turn) is offered as an attacker with the reason, which names
  the card. Combat is skipped when the active seat can declare no attacker. The
  mark ends at that turn's Cleanup, or when the unit leaves the floor.
- 57. "Exhaust its host" as a cost is checked with the rest of the cost: refused
  when the part is solo or its host is exhausted.
- 58. The attack tax: declaring a chassis whose effective power meets a
  Structure's condition as an attacker costs its seat that Structure's compute,
  for each such Structure the defending seat controls, paid at the declaration.
  Power is read at the declaration, before any host-attacks trigger. With too
  little compute the declaration is refused with the reason. A solo part is not
  a chassis and pays nothing.
- 59. "Whenever this attacks and isn't blocked" queues with the host-unblocked
  triggers of row 42. Damage to your opponent's Core names its card as its cause.
- 60. Riot Mortar deals its 2 to your opponent's Core on top of its host's hit.
- 61. A library that putting its top card into the scrap heap empties counts
  toward the deathclock's start at the next deathclock step.
- 62. "Play this only if the deathclock has started" offers the play disabled
  with the reason before. Burnout's mark on your opponent's Core makes the next
  deathclock tick deal its damage to that Core once more, and that tick uses
  every such mark up.
- 63. "Whenever another chassis of yours is destroyed" queues in the state
  check's step that destroys it. A card destroyed in the same step gets nothing.
- 64. Compute at your next Boot is added after Boot sets compute, may go above
  the cap, and is used up there.
- 65. "The first part you play each turn" counts weapons and add-ons together.
- 66. "Ready up to N exhausted add-ons": with N or fewer exhausted it readies them
  all without asking; with more, one option per set of N, by object.
- 67. Bastion Frame readies an add-on attached to it as an activated ability,
  in either main phase, never as a choice inside the damage step.
- 68. Attach as an activated ability is row 44's attach behind a cost. An
  activated ability whose choice would have no option is refused with the
  reason, so its cost is never paid for nothing (Auxiliary Bench, Bastion
  Frame, Workshop Wrench).
- 69. A target add-on card from your scrap heap enters your floor solo.
- 70. "The unit that dealt it" is the source of the damage armor prevented; the
  effect does nothing when that source is not a unit on the floor.

Lasting effects are `Temp` records in `state.temps`: bonuses until end of turn
or combat, a part's prevention for this combat (row 55), a "can't attack" mark
(row 56), Burnout's mark on a Core (row 62) and compute waiting for a seat's
next Boot (row 64).

Nothing here uses the global `random`, `uuid` or `hash()`: the deal comes from
`state.rng`, and every collection the rules walk is a list or an
insertion-ordered dict.
"""
from __future__ import annotations

import hashlib
import importlib
import json
from dataclasses import dataclass, field, replace
from itertools import combinations, permutations
from random import Random
from typing import Iterable, Optional, Sequence

# ── Rules constants (CLK-11's manual reads its numbers from these names) ─────

HAND_SIZE = 7  # the refill draws up to this many
DECK_SIZE = 60
COMPUTE_BASE = 3  # compute at Boot is COMPUTE_BASE + turn, capped
COMPUTE_CAP = 10
SCRAP_CAP = 10
MAX_STRUCTURES = 3
NO_COMBAT_TURNS = 2  # turns 1 and 2, each seat's first, have no Combat
DEATHCLOCK_LIBRARY = 5  # the deathclock starts once a library holds this many cards or fewer
DEATHCLOCK_FIRST_DAMAGE = 2
DEATHCLOCK_GROWTH = 2  # each later tick deals this many times the last
SOLO_POWER = 1
SOLO_INTEGRITY = 1
SYNCHRONIZE_MIN = 2  # Synchronize's bonuses apply while you control this many chassis with it,
SYNCHRONIZE_MAX = 3  # up to this many (row 37)

# Card kinds.
CORE, CHASSIS, WEAPON, ADD_ON, TRANSIENT, STRUCTURE = "core", "chassis", "weapon", "add_on", "transient", "structure"
PARTS = (WEAPON, ADD_ON)
PART = "part"  # a Condition's kind: a weapon or an add-on (row 65)

# Zones. A part attached to a chassis is on the floor, with `host` set. A card
# being played is RESOLVING for the length of the play.
LIBRARY, HAND, FLOOR, SCRAP_HEAP, CORE_ZONE, RESOLVING = "library", "hand", "floor", "scrap_heap", "core", "resolving"

# Phases and steps. The ones a seat decides in are ALLOCATE (refill), ASSEMBLE
# and REASSEMBLE (main), ATTACK and BLOCK; the rest run on their own.
BOOT, ALLOCATE, DEATHCLOCK, ASSEMBLE = "boot", "allocate", "deathclock", "assemble"
BEGIN_COMBAT, ATTACK, BLOCKERS, BLOCK, DAMAGE, END_COMBAT = (
    "begin_combat", "attack", "blockers", "block", "damage", "end_combat")
REASSEMBLE, TURN_END, CLEANUP, OVER = "reassemble", "turn_end", "cleanup", "over"  # TURN_END runs on its own (row 25)

# ── The effect vocabulary ────────────────────────────────────────────────────

# When an effect happens.
STATIC = "static"  # always, while its card is on the floor
PRICE = "price"  # when a card's price is asked for (a discount)
ENTERS = "enters"  # when this card enters your floor
CHASSIS_ENTERS = "chassis_enters"  # whenever a chassis enters your floor, this one included
ATTACHED_TO_THIS = "attached_to_this"  # whenever a part is attached to this chassis
HOST_ATTACKS = "host_attacks"  # whenever this part's host attacks
DESTROYED = "destroyed"  # when this is destroyed (lethal damage, or its host's cascade)
HOST_DESTROYS = "host_destroys"  # whenever this part's host deals the damage that destroys a chassis
ACTIVATED = "activated"  # a cost, then the effect
RESOLVES = "resolves"  # a Transient, when played
HOST_DAMAGED = "host_damaged"  # when damage would be dealt to this part's host (Armor)
PLAY_TRANSIENT = "play_transient"  # whenever you play a transient: after it resolved and went to the scrap heap
START_OF_BOOT = "start_of_boot"  # after Boot readied your cards and set your compute
START_OF_REASSEMBLE = "start_of_reassemble"  # on entering your Reassemble
END_OF_YOUR_TURN = "end_of_your_turn"  # after your Reassemble, before Cleanup
THIS_ATTACHED = "this_attached"  # whenever this part is attached to a chassis
ABSORBS = "absorbs"  # whenever this part's armor prevents damage
PART_ATTACHED = "part_attached"  # whenever a part is attached to one of your chassis (row 42)
HOST_UNBLOCKED = "host_unblocked"  # whenever this part's host attacks and isn't blocked: after the damage
PLAY_CHASSIS = "play_chassis"  # whenever you play a chassis: after it entered your floor (row 43)
HOST_BLOCKS = "host_blocks"  # whenever this part's host blocks: when the blocks are confirmed (row 54)
UNBLOCKED = "unblocked"  # whenever this attacks and isn't blocked: after the damage (row 59)
CHASSIS_DESTROYED = "chassis_destroyed"  # whenever a chassis of yours is destroyed (row 63)
WHENS = (STATIC, PRICE, ENTERS, CHASSIS_ENTERS, ATTACHED_TO_THIS, HOST_ATTACKS, DESTROYED, HOST_DESTROYS,
         ACTIVATED, RESOLVES, HOST_DAMAGED, PLAY_TRANSIENT, START_OF_BOOT, START_OF_REASSEMBLE, END_OF_YOUR_TURN,
         THIS_ATTACHED, ABSORBS, PART_ATTACHED, HOST_UNBLOCKED, PLAY_CHASSIS, HOST_BLOCKS, UNBLOCKED, CHASSIS_DESTROYED)

# What an effect does.
DISCOUNT = "discount"  # PRICE: the card costs n less (per scrap with per=PER_SCRAP), not below `floor`
GAIN_SCRAP = "gain_scrap"
DRAW = "draw"
ADD_COUNTER = "add_counter"  # put a +n `counter` counter on this
POWER = "power"  # +n power to whom `applies` names (for `duration`, or while static)
INTEGRITY = "integrity"
SCRAP_TOP = "scrap_top"  # the top card of your library to your scrap heap; with may: a chassis may come to the floor
PUT_ONTO_FLOOR = "put_onto_floor"  # the target card onto your floor (exhausted if `exhausted`)
MOVE_SELF = "move_self"  # this part from its host to the target chassis
DEAL_DAMAGE = "deal_damage"  # n damage to the target, from this card
DEAL_POWER_DAMAGE = "deal_power_damage"  # the first target deals its effective power to the second
READY_SELF = "ready_self"
COMBAT_DAMAGE = "combat_damage"  # the host deals +n combat damage this combat
SHIELD = "shield"  # prevent the next n damage to the chassis that entered
ARMOR = "armor"  # HOST_DAMAGED: prevent up to n of it and exhaust this
RETURN_TO_HAND = "return_to_hand"  # a `condition.kind` card from your scrap heap to your hand: the target, or a pick
SCRAP_FROM_HAND = "scrap_from_hand"  # you may put a card from your hand into your scrap heap; if you do, `then`
SCRY = "scry"  # look at your top n cards; any go to your scrap heap, the rest back on top in the order you choose
MAY_SCRAP_TOP = "may_scrap_top"  # you may put your top card into your scrap heap; if it matches `condition`, `then`
READY_ADD_ON = "ready_add_on"  # ready an exhausted add-on of yours (a pick)
REMOVE_DAMAGE = "remove_damage"  # all damage off the target
GAIN_COMPUTE = "gain_compute"  # n compute, which may go above the cap
DEAL_WEAPON_DAMAGE = "deal_weapon_damage"  # the first target deals damage equal to its attached weapons to the second
LOCK_ADD_ONS = "lock_add_ons"  # the opposing seat's add-ons do not ready at its next Boot
NEXT_DISCOUNT = "next_discount"  # the next `condition.kind` card you play this turn costs n less, not below `floor`
SCRAP_COST = "scrap_cost"  # PRICE: playing this also costs n scrap
OWN_BONUSES = "own_bonuses"  # STATIC: while this part is solo, it is a 1/1 plus its own bonuses (Self-Mobile)
POWER_AND_INTEGRITY = "power_and_integrity"  # +n/+n to whom `applies` names
ATTACH_PART = "attach_part"  # attach a solo `condition.kind` part of yours to a chassis of yours with room (row 44)
CORE_INTEGRITY = "core_integrity"  # your Core gains n integrity, up to its printed integrity (row 53)
HOST_SHIELD = "host_shield"  # prevent the next n damage that would be dealt to this part's host this combat (row 55)
CANT_ATTACK = "cant_attack"  # STATIC: its host can't attack; with a target: until its controller's next turn ends
ATTACK_TAX = "attack_tax"  # STATIC: attacking with an opposing `condition` chassis costs n compute (row 58)
DAMAGE_CORE = "damage_core"  # n damage to your opponent's Core (row 59)
SCRAP_THEIR_TOP = "scrap_their_top"  # the top n cards of your opponent's library to their scrap heap (row 61)
EXTRA_TICK = "extra_tick"  # the next deathclock tick deals its damage to your opponent's Core n more times (row 62)
PLAY_ONLY_IF = "play_only_if"  # PRICE: this can be played only while `check` holds (row 62)
BOOT_COMPUTE = "boot_compute"  # n compute at your next Boot (row 64)
DAMAGE_SOURCE = "damage_source"  # ABSORBS: n damage to the unit that dealt the damage prevented (row 70)
MAY_EXHAUST = "may_exhaust"  # you may exhaust a ready add-on of yours; if you do, `then`
DOS = (DISCOUNT, GAIN_SCRAP, DRAW, ADD_COUNTER, POWER, INTEGRITY, SCRAP_TOP, PUT_ONTO_FLOOR, MOVE_SELF,
       DEAL_DAMAGE, DEAL_POWER_DAMAGE, READY_SELF, COMBAT_DAMAGE, SHIELD, ARMOR, RETURN_TO_HAND, SCRAP_FROM_HAND,
       SCRY, MAY_SCRAP_TOP, READY_ADD_ON, REMOVE_DAMAGE, GAIN_COMPUTE, DEAL_WEAPON_DAMAGE, LOCK_ADD_ONS,
       NEXT_DISCOUNT, SCRAP_COST, OWN_BONUSES, POWER_AND_INTEGRITY, ATTACH_PART, CORE_INTEGRITY, HOST_SHIELD,
       CANT_ATTACK, ATTACK_TAX, DAMAGE_CORE, SCRAP_THEIR_TOP, EXTRA_TICK, PLAY_ONLY_IF, BOOT_COMPUTE, DAMAGE_SOURCE,
       MAY_EXHAUST)
# The verbs that ask their controller a choice while they resolve (row 23). RETURN_TO_HAND with a target on the
# floor returns a chassis (row 45).
CHOOSES = (RETURN_TO_HAND, SCRAP_FROM_HAND, SCRY, MAY_SCRAP_TOP, READY_ADD_ON, ATTACH_PART, MAY_EXHAUST)
# The other verbs CLK-4 and CLK-6 add that resolve. These and CHOOSES write their effect event only when the state
# changes (row 35); CLK-3's verbs write it before they act.
HONEST = (REMOVE_DAMAGE, GAIN_COMPUTE, DEAL_WEAPON_DAMAGE, LOCK_ADD_ONS, NEXT_DISCOUNT, CORE_INTEGRITY, HOST_SHIELD,
          CANT_ATTACK, DAMAGE_CORE, SCRAP_THEIR_TOP, EXTRA_TICK, BOOT_COMPUTE, DAMAGE_SOURCE)
# The verbs whose words say their `then` ("If you do, ..."); on any other verb, `then` happens after it ("and ...").
_THEN_INSIDE = (SCRAP_FROM_HAND, MAY_SCRAP_TOP, MAY_EXHAUST)

# Whom a bonus or a discount applies to. ENTERED is the chassis that entered (a chassis-enters or a
# play-a-chassis trigger's `chassis`).
SELF, HOST, YOURS, TARGET, ENTERED = "self", "host", "yours", "target", "entered"
# What a number is counted per.
PER_SCRAP, PER_ATTACHED_WEAPON = "scrap", "attached_weapon"
# How long a lasting effect lasts (`Temp.until`): to the end of this turn or combat; through the end of turn
# `Temp.n` (a "can't attack" mark); to the next deathclock tick; to its seat's next Boot.
UNTIL_END_OF_TURN, UNTIL_END_OF_COMBAT = "end_of_turn", "end_of_combat"
UNTIL_TURN, UNTIL_NEXT_TICK, UNTIL_NEXT_BOOT = "turn", "next_tick", "next_boot"
# Whose a target is: `Target.whose`.
THEIRS = "theirs"
# What an activated ability needs of its source.
NEEDS_ATTACHED, NEEDS_EXHAUSTED = "attached", "exhausted"

# What a Check reads of its controller's game.
IF_PLAYED, IF_PLAYED_NONE, IF_IN_HEAP, IF_HOST_DAMAGE = "played", "played_none", "in_heap", "host_damage"
IF_CONTROL, IF_HOST_HAS = "control", "host_has"  # a count of chassis on your floor; a keyword of its host
IF_HOST_PARTS, IF_DEATHCLOCK = "host_parts", "deathclock"  # a count of its host's parts; the deathclock has started

# Keywords.
RECLAIM, MODULAR, ARMOR_KEYWORD, RETICULATE, SELF_MOBILE = "reclaim", "modular", "armor", "reticulate", "self_mobile"
SYNCHRONIZE = "synchronize"
_KEYWORD_NAMES = {RECLAIM: "Reclaim", MODULAR: "Modular", ARMOR_KEYWORD: "Armor", RETICULATE: "Reticulate",
                  SELF_MOBILE: "Self-Mobile", SYNCHRONIZE: "Synchronize"}

COUNTER_INTEGRITY = "integrity"  # each adds 1 integrity
COUNTER_SHIELD = "shield"  # each prevents the next 1 damage


@dataclass(frozen=True)
class Target:
    """What one target of an effect may be."""

    kinds: tuple[str, ...]  # card kinds: CHASSIS, CORE
    whose: str = "yours"  # "yours", THEIRS or "any"
    zone: str = FLOOR  # FLOOR (a Core is in its own zone), HAND or SCRAP_HEAP
    room_for_source: bool = False  # a chassis with room for the source part, other than its host


@dataclass(frozen=True)
class Condition:
    """Which cards an effect looks at."""

    kind: Optional[str] = None
    min_printed_integrity: Optional[int] = None  # printed, so it reads the same for a card in hand
    first_each_turn: bool = False  # the first card of `kind` the seat plays this turn
    max_printed_cost: Optional[int] = None  # printed, not the price paid (row 47)
    keyword: str = ""  # a card with this keyword
    other: bool = False  # not the effect's own card (YOURS, ATTACH_PART, CHASSIS_DESTROYED)
    on_this: bool = False  # READY_ADD_ON: only an add-on attached to the effect's own card
    min_power: Optional[int] = None  # effective power, read on the floor (the attack tax); a card alone never matches


@dataclass(frozen=True)
class Check:
    """A fact about its controller's game an effect needs: read when it resolves, or while a static applies."""

    test: str  # IF_PLAYED, IF_PLAYED_NONE, IF_IN_HEAP, IF_HOST_DAMAGE, IF_CONTROL, IF_HOST_HAS, IF_HOST_PARTS, ...
    kind: str = ""  # the card kind played, in the scrap heap, or counted on the floor or on its host
    n: int = 1  # at least this many (IF_PLAYED, IF_IN_HEAP, IF_HOST_DAMAGE, IF_CONTROL, IF_HOST_PARTS)
    most: Optional[int] = None  # IF_CONTROL: at most this many
    keyword: str = ""  # IF_CONTROL: count only cards with it; IF_HOST_HAS: the keyword
    other: bool = False  # IF_CONTROL: the effect's own card does not count
    exhausted: bool = False  # IF_CONTROL, IF_HOST_PARTS: count only exhausted cards (row 52)


# Synchronize's window (rows 37, 38): the check its own bonus and the statics it gates hold.
SYNCHRONIZE_WINDOW = Check(IF_CONTROL, CHASSIS, n=SYNCHRONIZE_MIN, most=SYNCHRONIZE_MAX, keyword=SYNCHRONIZE)


@dataclass(frozen=True)
class Cost:
    """An activated ability's whole cost, checked before anything changes."""

    compute: int = 0
    scrap: int = 0
    exhaust_self: bool = False
    exhaust_host: bool = False  # the part's host is exhausted (row 57)
    phase: Optional[str] = None  # offered only in this phase (REASSEMBLE)


@dataclass(frozen=True)
class Effect:
    when: str
    do: str
    n: int = 0
    applies: str = ""
    per: str = ""
    condition: Condition = Condition()
    targets: tuple[Target, ...] = ()
    cost: Cost = Cost()
    duration: str = ""
    floor: int = 0  # DISCOUNT: the lowest price it leaves
    counter: str = ""  # ADD_COUNTER: which counter
    exhausted: bool = False  # PUT_ONTO_FLOOR: the card enters exhausted
    may: bool = False  # SCRAP_TOP: a chassis may come to the floor instead (a mode of the play); ATTACH_PART: "you may"
    needs: str = ""  # ACTIVATED: NEEDS_ATTACHED or NEEDS_EXHAUSTED
    then: str = ""  # what happens if a "may" was done, or after the verb: `then_n` of DRAW, GAIN_COMPUTE, ...
    then_n: int = 0
    check: Optional[Check] = None  # without `instead`: the effect happens only if it holds
    instead: int = 0  # with `check`: the number when it holds (n otherwise)
    once_each_turn: bool = False  # this object's effect happens at most once a turn


@dataclass(frozen=True)
class Keyword:
    name: str
    n: int = 0


@dataclass(frozen=True)
class Card:
    """A card's printed numbers and its effects. Rules text is `rules_text(card)`, never a field."""

    name: str
    kind: str
    archetype: str
    cost: int = 0
    power: int = 0  # chassis
    integrity: int = 0  # chassis, printed
    weapon_slots: int = 0
    add_on_slots: int = 0
    power_bonus: int = 0  # parts
    integrity_bonus: int = 0  # add-ons
    slot_cost: int = 0  # weapons: weapon slots it takes
    core_integrity: int = 0  # a Core: the workshop's starting integrity
    keywords: tuple[Keyword, ...] = ()
    effects: tuple[Effect, ...] = ()


def _keyword_effects(kw: Keyword) -> tuple[Effect, ...]:
    """What a keyword does, as effects: the resolver runs these and its reminder text renders them."""
    if kw.name == RECLAIM:
        return (Effect(DESTROYED, GAIN_SCRAP, kw.n),)
    if kw.name == MODULAR:
        return (Effect(ACTIVATED, MOVE_SELF, cost=Cost(compute=1, phase=REASSEMBLE), needs=NEEDS_ATTACHED,
                       targets=(Target((CHASSIS,), room_for_source=True),)),)
    if kw.name == ARMOR_KEYWORD:
        return (Effect(HOST_DAMAGED, ARMOR, kw.n),)
    if kw.name == RETICULATE:
        return (Effect(END_OF_YOUR_TURN, DRAW, 1, check=Check(IF_PLAYED_NONE, TRANSIENT)),)
    if kw.name == SELF_MOBILE:
        return (Effect(STATIC, OWN_BONUSES),)
    if kw.name == SYNCHRONIZE:
        return (Effect(STATIC, POWER, 1, applies=SELF, check=SYNCHRONIZE_WINDOW),)
    raise ValueError(f"unknown keyword {kw.name!r}")


def has_keyword(card: Card, name: str) -> bool:
    return any(kw.name == name for kw in card.keywords)


# ── The catalog ──────────────────────────────────────────────────────────────

# Each module defines CARDS, a tuple of Card.
DATA_MODULES = ("src.cards.clankers.CLAN.data.common", "src.cards.clankers.CLAN.data.forge",
                "src.cards.clankers.CLAN.data.ethos", "src.cards.clankers.CLAN.data.mirth",
                "src.cards.clankers.CLAN.data.bulwark")

_CATALOG: dict[str, Card] = {}
_MODULE_OF: dict[str, str] = {}


def catalog() -> dict[str, Card]:
    """Every card the core knows, by name. Names are unique across the data modules."""
    if not _CATALOG:
        for module in DATA_MODULES:
            for c in importlib.import_module(module).CARDS:
                if c.name in _CATALOG:
                    raise ValueError(f"two cards are named {c.name!r} ({_MODULE_OF[c.name]}, {module})")
                _CATALOG[c.name] = c
                _MODULE_OF[c.name] = module
    return _CATALOG


def card_module(name: str) -> str:
    catalog()
    return _MODULE_OF[name]


def card_named(name: str) -> Card:
    return catalog()[name]


_ALL_EFFECTS: dict[str, tuple[Card, tuple[Effect, ...]]] = {}  # by name; checked against the record itself


def all_effects(card: Card) -> tuple[Effect, ...]:
    """The card's effects, then each keyword's."""
    found = _ALL_EFFECTS.get(card.name)
    if found is None or found[0] is not card:
        found = (card, card.effects + tuple(e for kw in card.keywords for e in _keyword_effects(kw)))
        _ALL_EFFECTS[card.name] = found
    return found[1]


def activated(card: Card) -> list[Effect]:
    return [e for e in all_effects(card) if e.when == ACTIVATED]


# ── The state ────────────────────────────────────────────────────────────────


@dataclass
class Obj:
    """A card in a game. Its id stays the same in every zone; what it had on the floor resets when it leaves."""

    id: str
    card: str
    owner: str
    zone: str
    damage: int = 0
    exhausted: bool = False
    host: Optional[str] = None
    parts: list[str] = field(default_factory=list)
    counters: dict[str, int] = field(default_factory=dict)

    def copy(self) -> Obj:
        return Obj(self.id, self.card, self.owner, self.zone, self.damage, self.exhausted, self.host,
                   list(self.parts), dict(self.counters))


@dataclass
class Seat:
    id: str
    core: str  # the Core's object id
    integrity: int
    compute: int = 0
    scrap: int = 0
    library: list[str] = field(default_factory=list)  # top first
    hand: list[str] = field(default_factory=list)
    floor: list[str] = field(default_factory=list)  # in the order cards entered
    scrap_heap: list[str] = field(default_factory=list)
    played: dict[str, int] = field(default_factory=dict)  # cards played this turn, by kind
    add_ons_locked: bool = False  # its add-ons do not ready at its next Boot (row 30)
    # Discounts on the next card of a kind played this turn (row 31): {"card", "kind", "n", "floor"}.
    discounts: list[dict] = field(default_factory=list)

    def copy(self) -> Seat:
        return Seat(self.id, self.core, self.integrity, self.compute, self.scrap, list(self.library),
                    list(self.hand), list(self.floor), list(self.scrap_heap), dict(self.played), self.add_ons_locked,
                    [dict(d) for d in self.discounts])


@dataclass(frozen=True)
class Temp:
    """A lasting effect on an object: a bonus until end of turn or of combat (POWER, INTEGRITY, COMBAT_DAMAGE), a
    part's prevention for this combat (HOST_SHIELD, `n` left), a "can't attack" mark (CANT_ATTACK, through the end
    of turn `n`), Burnout's mark on a Core (EXTRA_TICK) or compute for a Core's seat at its next Boot
    (BOOT_COMPUTE)."""

    obj: str
    stat: str
    n: int
    until: str  # UNTIL_END_OF_TURN, UNTIL_END_OF_COMBAT, UNTIL_TURN, UNTIL_NEXT_TICK or UNTIL_NEXT_BOOT
    source: str  # the card name that gave it


@dataclass(frozen=True)
class Outcome:
    """How a finished game ended. `winner` is None for a draw."""

    winner: Optional[str]
    cause: str
    turns: int


@dataclass
class State:
    seats: dict[str, Seat]
    order: list[str]  # seat 1, seat 2
    objects: dict[str, Obj]
    rng: Random
    turn: int = 0
    active: str = ""
    phase: str = BOOT
    attackers: list[str] = field(default_factory=list)
    blocks: dict[str, str] = field(default_factory=dict)  # attacker -> blocker
    temps: list[Temp] = field(default_factory=list)
    deathclock: Optional[int] = None  # None until it starts; then the ticks dealt so far
    next_id: int = 1
    result: Optional[Outcome] = None
    # Triggers waiting to resolve, in order: {"source": object id, "effect": index in all_effects of its card,
    # "info": JSON values}. Empty at every decision but a choice.
    waiting: list[dict] = field(default_factory=list)
    # The choice a seat must make before anything else happens (row 23), or None: {"seat", "source", "effect",
    # "info", "seen": the cards it looks at, "play": {"next", "targets"} when it stopped a Transient mid-play}.
    choice: Optional[dict] = None
    once: list[list] = field(default_factory=list)  # [object id, effect index] used this turn (row 27)


@dataclass(frozen=True)
class Pending:
    seat: str
    kind: str  # "refill", "main", "attack", "block", or "choice" (an effect asks it while it resolves)


@dataclass(frozen=True)
class Action:
    """One complete action. Field for field `src.ai.core.port.Action`.

    `modes` holds a play's choice for a "may" (Iron Spire: (1,) takes a
    chassis, (0,) scraps it) and an activation's ability index.
    """

    id: str
    label: str
    kind: str
    source: Optional[str] = None
    targets: tuple[str, ...] = ()
    modes: tuple[int, ...] = ()
    placement: Optional[str] = None
    x: Optional[int] = None
    disabled_reason: Optional[str] = None


@dataclass(frozen=True)
class Result:
    """What `apply` did. `notes` is what the player should be told about an accepted action."""

    ok: bool
    reason: str = ""
    events: tuple[dict, ...] = ()
    notes: tuple[str, ...] = ()


@dataclass(frozen=True)
class SeatSpec:
    id: str
    core: str
    cards: tuple[str, ...]


# ── Small reads ──────────────────────────────────────────────────────────────


def _card(state: State, oid: str) -> Card:
    return catalog()[state.objects[oid].card]


def _num(oid: str) -> int:
    return int(oid[1:])


def _other(state: State, seat: str) -> str:
    return state.order[1] if seat == state.order[0] else state.order[0]


def is_unit(state: State, oid: str) -> bool:
    """A chassis, or a solo part, on a floor: what attacks, blocks and takes combat damage."""
    obj = state.objects[oid]
    if obj.zone != FLOOR:
        return False
    kind = _card(state, oid).kind
    return kind == CHASSIS or (kind in PARTS and obj.host is None)


def _chassis_on_floor(state: State, seat: str) -> list[str]:
    return [o for o in state.seats[seat].floor if _card(state, o).kind == CHASSIS]


def _structures(state: State, seat: str) -> list[str]:
    return [o for o in state.seats[seat].floor if _card(state, o).kind == STRUCTURE]


def _ready_units(state: State, seat: str) -> list[str]:
    return [o for o in state.seats[seat].floor if is_unit(state, o) and not state.objects[o].exhausted]


def _attached_weapons(state: State, oid: str) -> int:
    return sum(1 for p in state.objects[oid].parts if _card(state, p).kind == WEAPON)


def _free_slots(state: State, chassis: str, kind: str) -> int:
    ch = _card(state, chassis)
    parts = [_card(state, p) for p in state.objects[chassis].parts]
    if kind == WEAPON:
        return ch.weapon_slots - sum(p.slot_cost for p in parts if p.kind == WEAPON)
    return ch.add_on_slots - sum(1 for p in parts if p.kind == ADD_ON)


def _slots_needed(part: Card) -> int:
    return part.slot_cost if part.kind == WEAPON else 1


def _has_room(state: State, chassis: str, part: Card) -> bool:
    return _free_slots(state, chassis, part.kind) >= _slots_needed(part)


def _room_text(state: State, chassis: str, part: Card) -> str:
    free = _free_slots(state, chassis, part.kind)
    slot = "weapon" if part.kind == WEAPON else "add-on"
    need = _slots_needed(part)
    return (f"{_card(state, chassis).name} has {free} free {slot} slot{'' if free == 1 else 's'}, "
            f"{part.name} needs {need}")


def _matches(cond: Condition, card: Card, seat: Optional[Seat] = None, *, played: bool = False,
             power: Optional[int] = None) -> bool:
    """Whether `card` is what `cond` looks at. "The first each turn" reads the seat's play count: 0 when a price is
    asked (the card is not played yet), 1 when `played` (a trigger of the play itself; `_play` has counted it)."""
    if cond.kind is not None and not (card.kind in PARTS if cond.kind == PART else card.kind == cond.kind):
        return False
    if cond.min_printed_integrity is not None and card.integrity < cond.min_printed_integrity:
        return False
    if cond.max_printed_cost is not None and card.cost > cond.max_printed_cost:
        return False
    if cond.keyword and not has_keyword(card, cond.keyword):
        return False
    if cond.min_power is not None and (power is None or power < cond.min_power):
        return False
    if cond.first_each_turn:
        kinds = PARTS if cond.kind == PART else (card.kind,)  # row 65: weapons and add-ons count together
        if seat is None or sum(seat.played.get(k, 0) for k in kinds) != (1 if played else 0):
            return False
    return True


def _holds(state: State, check: Check, src: str) -> bool:
    """Whether `check` holds for the controller of `src` (and its host, for IF_HOST_DAMAGE)."""
    obj = state.objects[src]
    seat = state.seats[obj.owner]
    if check.test == IF_PLAYED:
        return seat.played.get(check.kind, 0) >= check.n
    if check.test == IF_PLAYED_NONE:
        return seat.played.get(check.kind, 0) == 0
    if check.test == IF_IN_HEAP:
        return sum(1 for o in seat.scrap_heap if _card(state, o).kind == check.kind) >= check.n
    if check.test == IF_HOST_DAMAGE:
        return obj.host is not None and state.objects[obj.host].damage >= check.n
    if check.test == IF_CONTROL:  # rows 37, 41: a solo part is not a chassis
        count = sum(1 for o in seat.floor if not (check.other and o == src) and _card(state, o).kind == check.kind
                    and (not check.keyword or has_keyword(_card(state, o), check.keyword))
                    and (not check.exhausted or state.objects[o].exhausted))
        return check.n <= count and (check.most is None or count <= check.most)
    if check.test == IF_HOST_HAS:
        return obj.host is not None and has_keyword(_card(state, obj.host), check.keyword)
    if check.test == IF_HOST_PARTS:  # row 52: its host's parts of the kind, itself included
        return obj.host is not None and check.n <= sum(
            1 for p in state.objects[obj.host].parts
            if _card(state, p).kind == check.kind and (not check.exhausted or state.objects[p].exhausted))
    if check.test == IF_DEATHCLOCK:
        return state.deathclock is not None
    raise ValueError(f"unknown check {check.test!r}")


# ── Numbers ──────────────────────────────────────────────────────────────────


# The numbers a bonus verb changes.
_STATS_OF = {POWER: (POWER,), INTEGRITY: (INTEGRITY,), POWER_AND_INTEGRITY: (POWER, INTEGRITY)}


@dataclass
class _Stats:
    power: int
    integrity: int
    power_from: list[str]  # cards whose effects changed the power
    integrity_from: list[str]


def _stats(state: State, oid: str) -> _Stats:
    obj = state.objects[oid]
    card = _card(state, oid)
    if not is_unit(state, oid):
        return _Stats(card.power, card.integrity, [], [])
    if card.kind != CHASSIS:
        stats = _Stats(SOLO_POWER, SOLO_INTEGRITY, [], [])
        if any(e.do == OWN_BONUSES for e in all_effects(card)):  # Self-Mobile (row 26)
            stats.power += card.power_bonus
            stats.integrity += card.integrity_bonus
            if card.power_bonus:
                stats.power_from.append(card.name)
            if card.integrity_bonus:
                stats.integrity_from.append(card.name)
    else:
        stats = _Stats(card.power, card.integrity, [], [])
        for pid in obj.parts:  # row 51: a part gives its bonuses exhausted or ready; a weapon gives no integrity
            pc = _card(state, pid)
            stats.power += pc.power_bonus
            if pc.kind == ADD_ON:
                stats.integrity += pc.integrity_bonus
            for t in state.temps:  # a part's own bonus this turn goes to its host (row 29)
                if t.obj == pid and t.stat in (POWER, INTEGRITY):
                    _add(stats, t.stat, t.n, t.source)
        stats.integrity += obj.counters.get(COUNTER_INTEGRITY, 0)
    for seat_id in state.order:
        seat = state.seats[seat_id]
        for sid in [seat.core] + seat.floor:
            src = state.objects[sid]
            sc = _card(state, sid)
            for eff in all_effects(sc):
                if eff.when != STATIC or eff.do not in _STATS_OF:
                    continue
                if eff.applies == SELF:
                    reaches = sid == oid
                elif eff.applies == HOST:  # row 51: exhausted or ready
                    reaches = src.host == oid
                elif eff.applies == YOURS:
                    reaches = (src.owner == obj.owner and _matches(eff.condition, card)
                               and not (eff.condition.other and sid == oid))
                else:
                    reaches = False
                if not reaches or (eff.check is not None and not _holds(state, eff.check, sid)):
                    continue
                amount = eff.n * (_attached_weapons(state, oid) if eff.per == PER_ATTACHED_WEAPON else 1)
                if amount == 0:
                    continue
                for stat in _STATS_OF[eff.do]:
                    _add(stats, stat, amount, sc.name)
    for t in state.temps:
        if t.obj == oid and t.stat in (POWER, INTEGRITY):
            _add(stats, t.stat, t.n, t.source)
    return stats


def _add(stats: _Stats, stat: str, n: int, source: str) -> None:
    if stat == POWER:
        stats.power += n
        stats.power_from.append(source)
    else:
        stats.integrity += n
        stats.integrity_from.append(source)


def effective_power(state: State, oid: str) -> int:
    return _stats(state, oid).power


def effective_integrity(state: State, oid: str) -> int:
    return _stats(state, oid).integrity


def _price(state: State, seat_id: str, oid: str) -> tuple[int, list[str]]:
    """The price after every discount: its own, then its seat's Core's, then its seat's Structures', then the
    discounts waiting for the next card of its kind (row 31)."""
    seat = state.seats[seat_id]
    card = _card(state, oid)
    price = card.cost
    used: list[str] = []
    sources = [(card, SELF)] + [(_card(state, seat.core), YOURS)]
    sources += [(_card(state, s), YOURS) for s in _structures(state, seat_id)]
    for src, applies in sources:
        for eff in all_effects(src):
            if eff.when != PRICE or eff.do != DISCOUNT or eff.applies != applies:
                continue
            if not _matches(eff.condition, card, seat):
                continue
            amount = eff.n * (seat.scrap if eff.per == PER_SCRAP else 1)
            if amount <= 0 or price <= eff.floor:
                continue
            price = max(eff.floor, price - amount)
            used.append(src.name)
    for d in seat.discounts:
        if d["kind"] == card.kind and price > d["floor"]:
            price = max(d["floor"], price - d["n"])
            used.append(d["card"])
    return price, used


def scrap_cost(card: Card) -> int:
    """The scrap a play of `card` costs besides its compute (row 32)."""
    return sum(e.n for e in all_effects(card) if e.do == SCRAP_COST)


def price(state: State, seat: str, card_id: str) -> int:
    return _price(state, seat, card_id)[0]


# ── Calls ────────────────────────────────────────────────────────────────────


def pending(state: State) -> Optional[Pending]:
    if state.result is not None:
        return None
    if state.choice is not None:
        return Pending(state.choice["seat"], "choice")
    if state.phase == ALLOCATE:
        return Pending(state.active, "refill")
    if state.phase in (ASSEMBLE, REASSEMBLE):
        return Pending(state.active, "main")
    if state.phase == ATTACK:
        return Pending(state.active, "attack")
    if state.phase == BLOCK:
        return Pending(_other(state, state.active), "block")
    return None


def outcome(state: State) -> Optional[Outcome]:
    return state.result


def new_game(seed: int, seats: Sequence[SeatSpec | tuple]) -> State:
    """Deal a game: seat 1's 60 cards shuffled, then seat 2's; 7 each, seat 1 first; then turn 1."""
    specs = [s if isinstance(s, SeatSpec) else SeatSpec(s[0], s[1], tuple(s[2])) for s in seats]
    if len(specs) != 2 or specs[0].id == specs[1].id or not all(isinstance(s.id, str) for s in specs):
        raise ValueError("a Clankers game has two seats with different string ids")
    cards = catalog()
    for spec in specs:
        if spec.core not in cards or cards[spec.core].kind != CORE:
            raise ValueError(f"{spec.core!r} is not a Core")
        if len(spec.cards) != DECK_SIZE:
            raise ValueError(f"a deck holds {DECK_SIZE} cards, not {len(spec.cards)}")
        for name in spec.cards:
            if name not in cards or cards[name].kind == CORE:
                raise ValueError(f"{name!r} is not a card a deck can hold")
    rng = Random(seed)
    shuffled = []
    for spec in specs:
        names = list(spec.cards)
        rng.shuffle(names)
        shuffled.append(names)
    state = State(seats={}, order=[s.id for s in specs], objects={}, rng=rng)
    for spec, names in zip(specs, shuffled):
        library = [_new_obj(state, name, spec.id, LIBRARY) for name in names]
        core = _new_obj(state, spec.core, spec.id, CORE_ZONE)
        state.seats[spec.id] = Seat(spec.id, core, cards[spec.core].core_integrity, library=library)
    for seat_id in state.order:
        _draw(state, seat_id, HAND_SIZE)
    ctx = _Ctx()
    _advance(state, ctx)
    return state


def _new_obj(state: State, name: str, owner: str, zone: str) -> str:
    oid = f"o{state.next_id}"
    state.next_id += 1
    state.objects[oid] = Obj(oid, name, owner, zone)
    return oid


def _json_copy(value):
    """A deep copy of JSON values (dicts, lists and scalars)."""
    if isinstance(value, dict):
        return {k: _json_copy(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_json_copy(v) for v in value]
    return value


def clone(state: State) -> State:
    """A full, independent copy: no list, dict or record is shared."""
    rng = Random()
    rng.setstate(state.rng.getstate())
    return State(
        seats={k: s.copy() for k, s in state.seats.items()},
        order=list(state.order),
        objects={k: o.copy() for k, o in state.objects.items()},
        rng=rng, turn=state.turn, active=state.active, phase=state.phase,
        attackers=list(state.attackers), blocks=dict(state.blocks), temps=list(state.temps),
        deathclock=state.deathclock, next_id=state.next_id, result=state.result,
        waiting=_json_copy(state.waiting), choice=_json_copy(state.choice), once=_json_copy(state.once),
    )


def to_json(state: State) -> dict:
    """The whole state but the RNG, as JSON values."""
    return {
        "order": list(state.order),
        "turn": state.turn,
        "active": state.active,
        "phase": state.phase,
        "deathclock": state.deathclock,
        "next_id": state.next_id,
        "attackers": list(state.attackers),
        "blocks": dict(state.blocks),
        "temps": [{"obj": t.obj, "stat": t.stat, "n": t.n, "until": t.until, "source": t.source}
                  for t in state.temps],
        "result": None if state.result is None else {
            "winner": state.result.winner, "cause": state.result.cause, "turns": state.result.turns},
        "waiting": _json_copy(state.waiting),
        "choice": _json_copy(state.choice),
        "once": _json_copy(state.once),
        "seats": {k: {"id": s.id, "core": s.core, "integrity": s.integrity, "compute": s.compute,
                      "scrap": s.scrap, "library": list(s.library), "hand": list(s.hand),
                      "floor": list(s.floor), "scrap_heap": list(s.scrap_heap), "played": dict(s.played),
                      "add_ons_locked": s.add_ons_locked, "discounts": _json_copy(s.discounts)}
                  for k, s in state.seats.items()},
        "objects": {k: {"id": o.id, "card": o.card, "owner": o.owner, "zone": o.zone, "damage": o.damage,
                        "exhausted": o.exhausted, "host": o.host, "parts": list(o.parts),
                        "counters": dict(o.counters)}
                    for k, o in state.objects.items()},
    }


def digest(state: State) -> str:
    """sha256 of the canonical JSON of `to_json(state)` and the RNG's state."""
    version, internal, gauss = state.rng.getstate()
    blob = json.dumps([to_json(state), [version, list(internal), gauss]], sort_keys=True,
                      separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()


# ── Legal actions ────────────────────────────────────────────────────────────


def _aid(kind: str, source: Optional[str] = None, modes: tuple[int, ...] = (), placement: Optional[str] = None,
         targets: tuple[str, ...] = ()) -> str:
    parts = [kind]
    if source:
        parts.append(source)
    if modes:
        parts.append("m" + ".".join(str(m) for m in modes))
    if placement:
        parts.append("@" + placement)
    if targets:
        parts.append(">" + ",".join(targets))
    return " ".join(parts)


def _act(kind: str, label: str, source: Optional[str] = None, *, targets: tuple[str, ...] = (),
         modes: tuple[int, ...] = (), placement: Optional[str] = None, reason: Optional[str] = None) -> Action:
    return Action(_aid(kind, source, modes, placement, targets), label, kind, source, targets, modes, placement,
                  None, reason)


def legal_actions(state: State, seat: str) -> list[Action]:
    """Every action `seat` can take now, and the ones it cannot with the reason. Changes nothing."""
    p = pending(state)
    if p is None or p.seat != seat:
        return []
    if p.kind == "choice":
        return _choice_actions(state, state.choice)
    if p.kind == "refill":
        need = HAND_SIZE - len(state.seats[seat].hand)
        n = min(need, len(state.seats[seat].library))
        return [_act("take_refill", f"Take the refill (draw {n})"), _act("decline_refill", "Decline the refill")]
    if p.kind == "main":
        return _main_actions(state, seat)
    if p.kind == "attack":
        acts = []
        for o in _ready_units(state, seat):
            if o in state.attackers:
                continue
            tax, _ = _attack_tax(state, seat, o)
            label = f"Attack with {_card(state, o).name}" + (f", paying {tax} compute" if tax else "")
            acts.append(_act("declare_attacker", label, o, reason=_attack_refusal(state, seat, o)))
        n = len(state.attackers)
        acts.append(_act("confirm_attack", f"Confirm the attack ({n})" if n else "No attack"))
        return acts
    blocking = set(state.blocks.values())
    open_attackers = [a for a in state.attackers if a not in state.blocks]
    acts = [_act("declare_blocker", f"Block {_card(state, a).name} with {_card(state, b).name}", b, targets=(a,))
            for b in _ready_units(state, seat) if b not in blocking for a in open_attackers]
    acts.append(_act("confirm_blocks", "Confirm the blocks" if state.blocks else "No blocks"))
    return acts


def _attack_tax(state: State, seat_id: str, oid: str) -> tuple[int, list[str]]:
    """What declaring `oid` as an attacker costs its seat in compute, and the cards that ask it (row 58)."""
    card = _card(state, oid)
    if card.kind != CHASSIS:
        return 0, []
    defender = state.seats[_other(state, seat_id)]
    tax, by, power = 0, [], None
    for sid in [defender.core] + defender.floor:
        sc = _card(state, sid)
        for eff in all_effects(sc):
            if eff.when == STATIC and eff.do == ATTACK_TAX:
                power = effective_power(state, oid) if power is None else power
                if _matches(eff.condition, card, power=power):
                    tax += eff.n
                    by.append(sc.name)
    return tax, by


def _attack_refusal(state: State, seat_id: str, oid: str) -> Optional[str]:
    """Why a ready unit cannot be declared as an attacker, or None (rows 56, 58)."""
    for t in state.temps:
        if t.obj == oid and t.stat == CANT_ATTACK:
            return f"Can't attack this turn: {t.source}"
    seat = state.seats[seat_id]
    for sid in [seat.core] + seat.floor:
        for eff in all_effects(_card(state, sid)):
            if eff.when == STATIC and eff.do == CANT_ATTACK and (
                    sid == oid if eff.applies == SELF else state.objects[sid].host == oid):
                return f"Can't attack: {_name(state, sid)}"
    tax, by = _attack_tax(state, seat_id, oid)
    if tax > seat.compute:
        return f"Costs {tax} compute to attack ({', '.join(dict.fromkeys(by))}), you have {seat.compute}"
    return None


def _main_actions(state: State, seat_id: str) -> list[Action]:
    seat = state.seats[seat_id]
    acts: list[Action] = []
    chassis = _chassis_on_floor(state, seat_id)
    for oid in seat.hand:
        card = _card(state, oid)
        cost, _ = _price(state, seat_id, oid)
        scrap = scrap_cost(card)
        short = None if cost <= seat.compute else f"Costs {cost} compute, you have {seat.compute}"
        if short is None and scrap > seat.scrap:
            short = f"Costs {scrap} scrap, you have {seat.scrap}"
        if short is None:
            short = next((f"Only if {_check_phrase(e.check)}" for e in all_effects(card)
                          if e.when == PRICE and e.do == PLAY_ONLY_IF and not _holds(state, e.check, oid)), None)
        head = f"Play {card.name} ({cost})" if not scrap else f"Play {card.name} ({cost} + {scrap} scrap)"
        if card.kind == CHASSIS:
            if any(e.when == ENTERS and e.do == SCRAP_TOP and e.may for e in all_effects(card)):
                acts.append(_act("play", f"{head}, keep a chassis from the top", oid, modes=(1,), reason=short))
                acts.append(_act("play", f"{head}, scrap the top card", oid, modes=(0,), reason=short))
            else:
                acts.append(_act("play", head, oid, reason=short))
        elif card.kind in PARTS:
            acts.append(_act("play", f"{head} solo", oid, reason=short))
            if short is None:
                for ch in chassis:
                    where = _card(state, ch).name
                    label = (f"{head} on {where}" if _has_room(state, ch, card)
                             else f"{head} on {where}: lands solo, no room")
                    acts.append(_act("play", label, oid, placement=ch))
        elif card.kind == TRANSIENT:
            eff = next((e for e in all_effects(card) if e.when == RESOLVES and e.targets), None)
            options, none_reason = _target_options(state, seat_id, eff, oid) if eff else ([()], None)
            if short is not None or none_reason is not None:
                acts.append(_act("play", head, oid, reason=short or none_reason))
            else:
                for tgts in options:
                    label = head if not tgts else f"{head}: " + ", ".join(_name(state, t) for t in tgts)
                    acts.append(_act("play", label, oid, targets=tgts))
        elif card.kind == STRUCTURE:
            built = _structures(state, seat_id)
            if short is not None or len(built) < MAX_STRUCTURES:
                acts.append(_act("play", head, oid, reason=short))
            else:
                for s in built:
                    acts.append(_act("play", f"{head}, replacing {_card(state, s).name}", oid, placement=s))
    for oid in seat.floor:
        obj = state.objects[oid]
        card = _card(state, oid)
        if card.kind in PARTS and obj.host is None:
            for ch in chassis:
                where = _card(state, ch).name
                reason = None if _has_room(state, ch, card) else f"No room: {_room_text(state, ch, card)}"
                acts.append(_act("attach", f"Attach {card.name} to {where}", oid, placement=ch, reason=reason))
    for oid in [seat.core] + seat.floor:
        card = _card(state, oid)
        for i, eff in enumerate(activated(card)):
            reason = _activation_refusal(state, seat_id, oid, eff)
            options, none_reason = _target_options(state, seat_id, eff, oid)
            head = f"Activate {card.name}"
            if reason is not None or none_reason is not None:
                acts.append(_act("activate", head, oid, modes=(i,), reason=reason or none_reason))
            else:
                for tgts in options:
                    label = head if not tgts else f"{head}: " + ", ".join(_name(state, t) for t in tgts)
                    acts.append(_act("activate", label, oid, modes=(i,), targets=tgts))
    acts.append(_act("end_phase", "End Assemble" if state.phase == ASSEMBLE else "End the turn"))
    return acts


def _name(state: State, oid: str) -> str:
    return _card(state, oid).name


def _activation_refusal(state: State, seat_id: str, oid: str, eff: Effect) -> Optional[str]:
    seat = state.seats[seat_id]
    obj = state.objects[oid]
    cost = eff.cost
    if cost.phase is not None and state.phase != cost.phase:
        return f"Only in {cost.phase.capitalize()}"
    if eff.needs == NEEDS_ATTACHED and obj.host is None:
        return "Not attached to a chassis"
    if eff.needs == NEEDS_EXHAUSTED and not obj.exhausted:
        return "Already ready"
    if cost.exhaust_self and obj.exhausted:
        return "Already exhausted"
    if cost.exhaust_host and obj.host is None:  # row 57
        return "Not attached to a chassis"
    if cost.exhaust_host and state.objects[obj.host].exhausted:
        return "Its host is exhausted"
    if cost.compute > seat.compute:
        return f"Costs {cost.compute} compute, you have {seat.compute}"
    if cost.scrap > seat.scrap:
        return f"Costs {cost.scrap} scrap, you have {seat.scrap}"
    if eff.do in CHOOSES and not eff.targets:  # row 68: a choice with no option would spend the cost for nothing
        record = {"seat": seat_id, "source": oid, "effect": all_effects(_card(state, oid)).index(eff), "info": {},
                  "seen": [], "play": None}
        if not _choice_actions(state, record):
            return _no_option_reason(eff)
    return None


def _no_option_reason(eff: Effect) -> str:
    if eff.do == READY_ADD_ON:
        return "No exhausted add-on attached to this" if eff.condition.on_this else "No exhausted add-on of yours"
    if eff.do == ATTACH_PART:
        return "No solo part of yours has a chassis of yours with room"
    return "Nothing to choose"


def _candidates(state: State, seat_id: str, t: Target, source: str) -> list[str]:
    seats = ([seat_id] if t.whose == "yours" else [_other(state, seat_id)] if t.whose == THEIRS
             else [seat_id, _other(state, seat_id)])
    out: list[str] = []
    for s in seats:
        seat = state.seats[s]
        pool = {FLOOR: seat.floor, HAND: seat.hand, SCRAP_HEAP: seat.scrap_heap}[t.zone]
        for oid in pool:
            if oid == source or _card(state, oid).kind not in t.kinds:
                continue
            if t.room_for_source and (oid == state.objects[source].host
                                      or not _has_room(state, oid, _card(state, source))):
                continue
            out.append(oid)
    if CORE in t.kinds and t.zone == FLOOR:
        out += [state.seats[s].core for s in seats]
    return out


def _no_target_reason(t: Target) -> str:
    noun = " or ".join("Core" if k == CORE else _NOUN[k] for k in t.kinds)
    if t.room_for_source:
        return "No other chassis of yours has room for it"
    if t.zone == HAND:
        return f"No {noun} card in your hand"
    if t.zone == SCRAP_HEAP:
        return f"No {noun} card in your scrap heap"
    if t.whose == THEIRS:
        return f"No {noun} of your opponent's on the floor"
    return f"No {noun} of yours on the floor" if t.whose == "yours" else f"No {noun} on the floor"


def _target_options(state: State, seat_id: str, eff: Effect, source: str) -> tuple[list[tuple[str, ...]], Optional[str]]:
    """Each legal target, or pair of different targets; or none, and why."""
    if not eff.targets:
        return [()], None
    lists = [_candidates(state, seat_id, t, source) for t in eff.targets]
    for t, found in zip(eff.targets, lists):
        if not found:
            return [], _no_target_reason(t)
    options: list[tuple[str, ...]] = [()]
    for found in lists:
        options = [o + (c,) for o in options for c in found if c not in o]
    if not options:
        return [], _no_target_reason(eff.targets[-1])
    return options, None


# ── Apply ────────────────────────────────────────────────────────────────────


def _trig(source: str, index: int, **info) -> dict:
    """A waiting trigger, as the plain record `state.waiting` holds: its info is JSON values."""
    return {"source": source, "effect": index, "info": _json_copy(info)}


def _effect_of(state: State, trig: dict) -> Effect:
    return all_effects(_card(state, trig["source"]))[trig["effect"]]


class _Ctx:
    """What one `apply` collects: its events, its notes, and the damage of this step. The triggers waiting are
    in the state (`state.waiting`), so a choice can stop resolution and a later `apply` resume it."""

    def __init__(self) -> None:
        self.events: list[dict] = []
        self.notes: list[str] = []
        self.mark = 0  # where the next step's triggers go in the queue: after the earlier steps' of this one
        self.hits: dict[str, str] = {}  # damaged object -> source of its last damage this step
        self.core_cause: dict[str, str] = {}  # seat -> what last damaged its Core


def apply(state: State, action: Action) -> Result:
    """Take `action` if it is an enabled action of `legal_actions`; otherwise refuse and change nothing."""
    p = pending(state)
    if p is None:
        return Result(False, "The game is over")
    match = next((a for a in legal_actions(state, p.seat) if a.id == action.id), None)
    if match is None:
        return Result(False, "Not a legal action now")
    if match.disabled_reason:
        return Result(False, match.disabled_reason)
    ctx = _Ctx()
    _perform(state, ctx, p.seat, match)
    _advance(state, ctx)
    return Result(True, "", tuple(ctx.events), tuple(ctx.notes))


def _perform(state: State, ctx: _Ctx, seat_id: str, a: Action) -> None:
    seat = state.seats[seat_id]
    if a.kind == "take_refill":
        drawn = _draw(state, seat_id, HAND_SIZE - len(seat.hand))
        ctx.events.append({"kind": "refill", "seat": seat_id, "drew": len(drawn)})
        state.phase = DEATHCLOCK
    elif a.kind == "decline_refill":
        ctx.events.append({"kind": "decline_refill", "seat": seat_id})
        state.phase = DEATHCLOCK
    elif a.kind == "play":
        _play(state, ctx, seat_id, a)
    elif a.kind == "attach":
        ctx.events.append({"kind": "attach", "seat": seat_id, "obj": a.source, "card": _name(state, a.source),
                           "host": a.placement})
        _attach(state, ctx, a.source, a.placement)
    elif a.kind == "activate":
        _activate(state, ctx, seat_id, a)
    elif a.kind == "end_phase":
        ctx.events.append({"kind": "end_phase", "seat": seat_id, "phase": state.phase})
        state.phase = BEGIN_COMBAT if state.phase == ASSEMBLE else TURN_END
    elif a.kind == "declare_attacker":
        tax, by = _attack_tax(state, seat_id, a.source)  # read before anything changes (row 58)
        state.attackers.append(a.source)
        ctx.events.append({"kind": "declare_attacker", "seat": seat_id, "obj": a.source,
                           "card": _name(state, a.source)})
        if tax:
            seat.compute -= tax
            ctx.events.append({"kind": "attack_tax", "seat": seat_id, "obj": a.source, "paid": tax, "cards": by})
    elif a.kind == "confirm_attack":
        _confirm_attack(state, ctx, seat_id)
    elif a.kind == "declare_blocker":
        state.blocks[a.targets[0]] = a.source
        ctx.events.append({"kind": "declare_blocker", "seat": seat_id, "obj": a.source,
                           "card": _name(state, a.source), "attacker": a.targets[0]})
    elif a.kind == "confirm_blocks":
        ctx.events.append({"kind": "blocks", "seat": seat_id, "blocks": dict(state.blocks)})
        _push(state, ctx, [_trig(p, i, host=b, attacker=atk) for atk, b in state.blocks.items() if is_unit(state, b)
                           for p in state.objects[b].parts for i, eff in enumerate(all_effects(_card(state, p)))
                           if eff.when == HOST_BLOCKS])  # row 54: they resolve before the damage step
        state.phase = DAMAGE
    elif a.kind == "choose":
        _answer(state, ctx, a)
    else:  # pragma: no cover - legal_actions offers no other kind
        raise ValueError(a.kind)


def _play(state: State, ctx: _Ctx, seat_id: str, a: Action) -> None:
    seat = state.seats[seat_id]
    oid = a.source
    card = _card(state, oid)
    cost, discounts = _price(state, seat_id, oid)
    seat.compute -= cost
    seat.hand.remove(oid)
    state.objects[oid].zone = RESOLVING
    seat.played[card.kind] = seat.played.get(card.kind, 0) + 1
    ctx.events.append({"kind": "play", "seat": seat_id, "obj": oid, "card": card.name, "paid": cost,
                       "printed": card.cost, "discounts": discounts, "targets": list(a.targets),
                       "placement": a.placement})
    seat.discounts = [d for d in seat.discounts if d["kind"] != card.kind]  # used up, whatever the price
    scrap = scrap_cost(card)
    if scrap:
        seat.scrap -= scrap
        ctx.events.append({"kind": "pay_scrap", "seat": seat_id, "obj": oid, "card": card.name, "scrap": scrap})
    if card.kind == TRANSIENT:
        _resolve_transient(state, ctx, seat_id, oid, a.targets, 0)
        return
    if card.kind == STRUCTURE and a.placement is not None:
        _leave_floor(state, a.placement)
        ctx.events.append({"kind": "scrapped", "obj": a.placement, "card": _name(state, a.placement),
                           "reason": "replaced"})
    _enter_floor(state, ctx, oid, via="play", modes=a.modes)
    if card.kind == CHASSIS:
        _moment(state, ctx, seat_id, PLAY_CHASSIS, chassis=oid)
    if card.kind in PARTS and a.placement is not None:
        if _has_room(state, a.placement, card):
            ctx.events.append({"kind": "attach", "seat": seat_id, "obj": oid, "card": card.name,
                               "host": a.placement})
            _attach(state, ctx, oid, a.placement)
        else:
            note = f"{card.name} landed solo: {_room_text(state, a.placement, card)}"
            ctx.notes.append(note)
            ctx.events.append({"kind": "landed_solo", "seat": seat_id, "obj": oid, "card": card.name,
                               "host": a.placement})


def _resolve_transient(state: State, ctx: _Ctx, seat_id: str, oid: str, targets: Sequence[str], start: int) -> None:
    """A Transient's effects from the `start`th on, then it goes to the scrap heap. A choice one of them asks
    stops the play; answering it comes back here with the next effect."""
    seat = state.seats[seat_id]
    effects = all_effects(_card(state, oid))
    for i in range(start, len(effects)):
        if effects[i].when != RESOLVES:
            continue
        _resolve(state, ctx, _trig(oid, i, targets=list(targets) if effects[i].targets else []))
        if state.choice is not None:
            state.choice["play"] = {"next": i + 1, "targets": list(targets)}
            return
    state.objects[oid].zone = SCRAP_HEAP
    seat.scrap_heap.append(oid)
    _moment(state, ctx, seat_id, PLAY_TRANSIENT, transient=oid)


def _moment(state: State, ctx: _Ctx, seat_id: str, when: str, **info) -> None:
    """Queue the triggers of a seat's moment from its Core and its floor (rows 24, 25, 43). A play trigger with a
    condition reads the card played."""
    seat = state.seats[seat_id]
    played = None
    if when in (PLAY_TRANSIENT, PLAY_CHASSIS):
        played = _card(state, info["transient" if when == PLAY_TRANSIENT else "chassis"])
    found = []
    for sid in [seat.core] + seat.floor:
        for i, eff in enumerate(all_effects(_card(state, sid))):
            if eff.when == when and (played is None or _matches(eff.condition, played, seat, played=True)):
                found.append(_trig(sid, i, **info))
    _push(state, ctx, found)


def _activate(state: State, ctx: _Ctx, seat_id: str, a: Action) -> None:
    seat = state.seats[seat_id]
    oid = a.source
    card = _card(state, oid)
    index = a.modes[0]
    eff = activated(card)[index]
    seat.compute -= eff.cost.compute
    seat.scrap -= eff.cost.scrap
    if eff.cost.exhaust_self:
        state.objects[oid].exhausted = True
    if eff.cost.exhaust_host:
        state.objects[state.objects[oid].host].exhausted = True
    ctx.events.append({"kind": "activate", "seat": seat_id, "obj": oid, "card": card.name, "index": index,
                       "targets": list(a.targets), "compute": eff.cost.compute, "scrap": eff.cost.scrap})
    _resolve(state, ctx, _trig(oid, all_effects(card).index(eff), targets=list(a.targets)))


def _confirm_attack(state: State, ctx: _Ctx, seat_id: str) -> None:
    if not state.attackers:
        ctx.events.append({"kind": "no_attack", "seat": seat_id})
        state.phase = END_COMBAT
        return
    for oid in state.attackers:
        state.objects[oid].exhausted = True
    ctx.events.append({"kind": "attack", "seat": seat_id, "attackers": list(state.attackers)})
    found = []
    for oid in state.attackers:
        for pid in state.objects[oid].parts:
            for i, eff in enumerate(all_effects(_card(state, pid))):
                if eff.when == HOST_ATTACKS:
                    found.append(_trig(pid, i, host=oid))
    _push(state, ctx, found)
    state.phase = BLOCKERS


# ── Moving cards ─────────────────────────────────────────────────────────────


def _draw(state: State, seat_id: str, n: int) -> list[str]:
    seat = state.seats[seat_id]
    drawn = []
    for _ in range(max(0, n)):
        if not seat.library:
            break
        oid = seat.library.pop(0)
        state.objects[oid].zone = HAND
        seat.hand.append(oid)
        drawn.append(oid)
    return drawn


def _remove_from_zone(state: State, oid: str) -> None:
    obj = state.objects[oid]
    seat = state.seats[obj.owner]
    {LIBRARY: seat.library, HAND: seat.hand, FLOOR: seat.floor, SCRAP_HEAP: seat.scrap_heap}[obj.zone].remove(oid)


def _leave_floor(state: State, oid: str, to: str = SCRAP_HEAP) -> None:
    """Move a card from the floor to its owner's scrap heap (or hand); what it had there resets.

    A chassis leaves after its parts (the callers move them first, or leave them solo), so `parts` is empty by then.
    """
    obj = state.objects[oid]
    if obj.host is not None:
        state.objects[obj.host].parts.remove(oid)
    _remove_from_zone(state, oid)
    obj.zone = to
    obj.damage, obj.exhausted, obj.host, obj.parts, obj.counters = 0, False, None, [], {}
    seat = state.seats[obj.owner]
    (seat.hand if to == HAND else seat.scrap_heap).append(oid)
    state.temps = [t for t in state.temps if t.obj != oid]
    state.once = [k for k in state.once if k[0] != oid]


def _enter_floor(state: State, ctx: _Ctx, oid: str, *, via: str, exhausted: bool = False,
                 modes: tuple[int, ...] = ()) -> None:
    """Put a card onto its owner's floor from wherever it is, fresh, and queue what its entering triggers.
    `modes` are those its play chose (Iron Spire's), carried in its own enter triggers."""
    obj = state.objects[oid]
    if obj.zone != RESOLVING:
        _remove_from_zone(state, oid)
    obj.zone = FLOOR
    obj.damage, obj.exhausted, obj.host, obj.parts, obj.counters = 0, exhausted, None, [], {}
    seat = state.seats[obj.owner]
    seat.floor.append(oid)
    card = _card(state, oid)
    ctx.events.append({"kind": "enter", "seat": obj.owner, "obj": oid, "card": card.name, "via": via,
                       "exhausted": exhausted})
    info = {"modes": list(modes)} if modes else {}
    found = [_trig(oid, i, **info) for i, eff in enumerate(all_effects(card)) if eff.when == ENTERS]
    if card.kind == CHASSIS:
        for sid in seat.floor:
            for i, eff in enumerate(all_effects(_card(state, sid))):
                if eff.when == CHASSIS_ENTERS and _matches(eff.condition, card):
                    found.append(_trig(sid, i, chassis=oid))
    _push(state, ctx, found)


def _attach(state: State, ctx: _Ctx, part: str, chassis: str) -> None:
    """Attach a part, and queue the attach triggers: the chassis's, the part's own, and its controller's Core's and
    floor's "a part is attached to one of your chassis" (row 42), as one step."""
    state.objects[part].host = chassis
    state.objects[chassis].parts.append(part)
    pc = _card(state, part)
    found = [_trig(chassis, i, part=part) for i, eff in enumerate(all_effects(_card(state, chassis)))
             if eff.when == ATTACHED_TO_THIS and _matches(eff.condition, pc)]
    found += [_trig(part, i, host=chassis) for i, eff in enumerate(all_effects(pc)) if eff.when == THIS_ATTACHED]
    seat = state.seats[state.objects[chassis].owner]
    found += [_trig(sid, i, part=part, host=chassis) for sid in [seat.core] + seat.floor
              for i, eff in enumerate(all_effects(_card(state, sid)))
              if eff.when == PART_ATTACHED and _matches(eff.condition, pc)]
    _push(state, ctx, found)


def _gain_scrap(state: State, ctx: _Ctx, seat_id: str, n: int, card: str, source: str) -> None:
    seat = state.seats[seat_id]
    before = seat.scrap
    seat.scrap = min(SCRAP_CAP, seat.scrap + n)
    ctx.events.append({"kind": "scrap", "seat": seat_id, "gained": seat.scrap - before, "card": card,
                       "source": source})


# ── Damage ───────────────────────────────────────────────────────────────────


def _deal(state: State, ctx: _Ctx, source: str, target: str, amount: int, *, cause: str,
          combat: bool = False, power_from: Iterable[str] = ()) -> None:
    """Deal `amount` from `source` to `target` (a unit or a Core), after shields and armor."""
    if amount <= 0:
        return
    tobj = state.objects[target]
    tcard = _card(state, target)
    event = {"kind": "damage", "source": source, "card": _name(state, source), "target": target,
             "target_card": tcard.name, "amount": amount, "combat": combat, "cause": cause,
             "power_from": list(power_from), "integrity_from": []}
    if tcard.kind == CORE:
        seat = state.seats[tobj.owner]
        seat.integrity -= amount
        ctx.core_cause[tobj.owner] = cause
        ctx.events.append(event)
        return
    if not is_unit(state, target):
        return
    event["integrity_from"] = _stats(state, target).integrity_from
    remaining = amount
    shield = tobj.counters.get(COUNTER_SHIELD, 0)
    if shield:
        stop = min(shield, remaining)
        remaining -= stop
        if shield - stop:
            tobj.counters[COUNTER_SHIELD] = shield - stop
        else:
            del tobj.counters[COUNTER_SHIELD]
        ctx.events.append({"kind": "prevent", "target": target, "amount": stop, "by": COUNTER_SHIELD})
    if remaining > 0 and any(t.stat == HOST_SHIELD for t in state.temps):  # row 55: after shields, before armor
        for pid in sorted(tobj.parts, key=_num):
            for i, t in enumerate(state.temps):
                if remaining > 0 and t.obj == pid and t.stat == HOST_SHIELD and t.n > 0:
                    stop = min(t.n, remaining)
                    remaining -= stop
                    state.temps[i] = replace(t, n=t.n - stop)
                    ctx.events.append({"kind": "prevent", "target": target, "amount": stop, "by": HOST_SHIELD,
                                       "obj": pid, "card": t.source})
        state.temps = [t for t in state.temps if not (t.stat == HOST_SHIELD and t.n <= 0)]
    absorbed: list[dict] = []
    for pid in sorted(tobj.parts, key=_num):
        if remaining <= 0:
            break
        part = state.objects[pid]
        if part.exhausted:
            continue
        pc = _card(state, pid)
        for eff in all_effects(pc):
            if eff.when == HOST_DAMAGED and eff.do == ARMOR and remaining > 0 and not part.exhausted:
                stop = min(eff.n, remaining)
                remaining -= stop
                part.exhausted = True
                ctx.events.append({"kind": "prevent", "target": target, "amount": stop, "by": ARMOR,
                                   "obj": pid, "card": pc.name})
                absorbed += [_trig(pid, i, prevented=stop, dealt_by=source)
                             for i, e in enumerate(all_effects(pc)) if e.when == ABSORBS]
    if absorbed:
        _push(state, ctx, absorbed)
    event["amount"] = remaining
    event["prevented"] = amount - remaining
    if remaining > 0:
        tobj.damage += remaining
        ctx.hits[target] = source
    ctx.events.append(event)


def _combat_damage(state: State, ctx: _Ctx) -> None:
    """Every blocked pair trades effective power, every unblocked attacker hits the Core; all of it lands. Then
    the parts of each attacker that was not blocked trigger, as one step (row 42)."""
    defender = _other(state, state.active)
    hits = []
    for a in state.attackers:
        if not is_unit(state, a):
            continue
        st = _stats(state, a)
        bonus = sum(t.n for t in state.temps if t.obj == a and t.stat == COMBAT_DAMAGE)
        sources = st.power_from + [t.source for t in state.temps if t.obj == a and t.stat == COMBAT_DAMAGE]
        b = state.blocks.get(a)
        if b is None:
            hits.append((a, state.seats[defender].core, st.power + bonus, sources))
        elif is_unit(state, b):
            bs = _stats(state, b)
            hits.append((a, b, st.power + bonus, sources))
            hits.append((b, a, bs.power, bs.power_from))
    for src, tgt, amount, sources in hits:
        _deal(state, ctx, src, tgt, amount, cause="combat", combat=True, power_from=sources)
    _push(state, ctx, [_trig(p, i, host=a) for a in state.attackers if a not in state.blocks and is_unit(state, a)
                       for p in [a] + state.objects[a].parts for i, eff in enumerate(all_effects(_card(state, p)))
                       if eff.when == (UNBLOCKED if p == a else HOST_UNBLOCKED)])  # rows 42, 59


# ── The resolver ─────────────────────────────────────────────────────────────


def _push(state: State, ctx: _Ctx, found: list[dict]) -> None:
    """Queue a step's triggers in the documented order: after the earlier steps of the action or trigger
    being resolved, ahead of the triggers that were already waiting before it."""
    active = state.active
    kept = []
    for t in found:
        if _effect_of(state, t).once_each_turn:  # row 27: counted when it triggers, reset at Cleanup
            key = [t["source"], t["effect"]]
            if key in state.once:
                continue
            state.once.append(key)
        kept.append(t)
    kept.sort(key=lambda t: (state.objects[t["source"]].owner != active, _num(t["source"]), t["effect"]))
    state.waiting[ctx.mark:ctx.mark] = kept
    ctx.mark += len(kept)


def _resolve(state: State, ctx: _Ctx, trig: dict) -> None:
    """Run one effect. The only place card effects change the state (with `_finish`, which ends an effect
    that asked a choice)."""
    eff, src = _effect_of(state, trig), trig["source"]
    obj = state.objects[src]
    owner = obj.owner
    card = _card(state, src)
    info = trig["info"]
    targets = tuple(info.get("targets", ()))
    n = eff.n
    if eff.check is not None:  # a false condition does nothing and writes nothing (row 35)
        holds = _holds(state, eff.check, src)
        if eff.instead:
            n = eff.instead if holds else eff.n
        elif not holds:
            return
    if eff.do in CHOOSES:
        _resolve_choosing(state, ctx, trig, eff, targets)
        return
    event = {"kind": "effect", "card": card.name, "source": src, "do": eff.do, "when": eff.when, "seat": owner}
    if eff.do in HONEST:
        _resolve_honest(state, ctx, event, eff, n, obj, targets, info)
        return
    ctx.events.append(event)
    if eff.do == GAIN_SCRAP:
        _gain_scrap(state, ctx, owner, n, card.name, src)
    elif eff.do == DRAW:
        drawn = _draw(state, owner, n)
        ctx.events.append({"kind": "draw", "seat": owner, "drew": len(drawn), "card": card.name})
    elif eff.do == ADD_COUNTER:
        whom = state.objects[info["chassis"]] if eff.applies == ENTERED else obj
        if whom.zone == FLOOR:
            whom.counters[eff.counter] = whom.counters.get(eff.counter, 0) + eff.n
    elif eff.do in _STATS_OF:
        if eff.applies == YOURS:  # each matching unit on its controller's floor now (row 46)
            whoms = [o for o in state.seats[owner].floor if is_unit(state, o) and _matches(eff.condition, _card(state, o))]
        else:
            whom = {TARGET: targets[0] if targets else None, HOST: obj.host or info.get("host"),
                    SELF: src, ENTERED: info.get("chassis")}.get(eff.applies)
            whoms = [] if whom is None else [whom]
        for whom in whoms:
            if eff.duration and state.objects[whom].zone == FLOOR:  # a unit, or a part (row 29)
                state.temps += [Temp(whom, stat, eff.n, eff.duration, card.name) for stat in _STATS_OF[eff.do]]
    elif eff.do == COMBAT_DAMAGE:
        whom = obj.host or info.get("host")
        if whom is not None:
            state.temps.append(Temp(whom, COMBAT_DAMAGE, eff.n, UNTIL_END_OF_COMBAT, card.name))
    elif eff.do == SCRAP_TOP:
        seat = state.seats[owner]
        if seat.library:
            top = seat.library[0]
            take = info.get("modes", [1])[0] == 1
            if eff.may and take and _matches(eff.condition, _card(state, top)):
                event["kept"] = _name(state, top)
                _enter_floor(state, ctx, top, via=card.name)
            else:
                seat.library.pop(0)
                state.objects[top].zone = SCRAP_HEAP
                seat.scrap_heap.append(top)
                event["scrapped"] = _name(state, top)
    elif eff.do == PUT_ONTO_FLOOR:
        _enter_floor(state, ctx, targets[0], via=card.name, exhausted=eff.exhausted)
    elif eff.do == MOVE_SELF:
        state.objects[obj.host].parts.remove(src)
        obj.host = None
        ctx.events.append({"kind": "attach", "seat": owner, "obj": src, "card": card.name, "host": targets[0]})
        _attach(state, ctx, src, targets[0])
    elif eff.do == DEAL_DAMAGE:
        _deal(state, ctx, src, targets[0], eff.n, cause=card.name)
    elif eff.do == DEAL_POWER_DAMAGE:
        st = _stats(state, targets[0])
        _deal(state, ctx, targets[0], targets[1], st.power, cause=card.name, power_from=st.power_from)
    elif eff.do == READY_SELF:
        obj.exhausted = False
    elif eff.do == SHIELD:
        whom = info["chassis"]
        if state.objects[whom].zone == FLOOR:
            counters = state.objects[whom].counters
            counters[COUNTER_SHIELD] = counters.get(COUNTER_SHIELD, 0) + eff.n
    else:  # pragma: no cover - the data holds no other verb (proof 8)
        raise ValueError(f"{card.name}: no resolver for {eff.do!r}")
    if eff.then:  # "and ...": the verb asks nothing, so its `then` always happens
        _do(state, ctx, owner, eff.then, eff.then_n, card.name, src, info)


def _resolve_honest(state: State, ctx: _Ctx, event: dict, eff: Effect, n: int, obj: Obj,
                    targets: tuple[str, ...], info: dict) -> None:
    """The verbs CLK-4 and CLK-6 add that ask no choice. Each writes its effect event only when it changes the
    state."""
    owner = obj.owner
    seat = state.seats[owner]
    their = state.seats[_other(state, owner)]
    if eff.do == REMOVE_DAMAGE:
        target = state.objects[targets[0]]
        if target.zone == FLOOR and target.damage > 0:
            ctx.events.append({**event, "removed": target.damage})
            target.damage = 0
    elif eff.do == GAIN_COMPUTE:
        ctx.events.append(event)
        _do(state, ctx, owner, GAIN_COMPUTE, n, event["card"])
    elif eff.do == DEAL_WEAPON_DAMAGE:
        if state.objects[targets[0]].zone == FLOOR and _attached_weapons(state, targets[0]) > 0:
            ctx.events.append(event)
            _deal(state, ctx, targets[0], targets[1], _attached_weapons(state, targets[0]), cause=event["card"])
    elif eff.do == LOCK_ADD_ONS:
        defender = state.seats[_other(state, owner)]
        if not defender.add_ons_locked:
            ctx.events.append({**event, "locked": defender.id})
            defender.add_ons_locked = True
    elif eff.do == NEXT_DISCOUNT:
        ctx.events.append(event)
        seat.discounts.append({"card": event["card"], "kind": eff.condition.kind or TRANSIENT, "n": n,
                               "floor": eff.floor})
    elif eff.do == CORE_INTEGRITY:
        if seat.integrity < _card(state, seat.core).core_integrity:
            ctx.events.append(event)
            _do(state, ctx, owner, CORE_INTEGRITY, n, event["card"])
    elif eff.do == HOST_SHIELD:
        if obj.zone == FLOOR and obj.host is not None:
            ctx.events.append({**event, "host": obj.host})
            state.temps.append(Temp(obj.id, HOST_SHIELD, n, UNTIL_END_OF_COMBAT, event["card"]))
    elif eff.do == CANT_ATTACK:  # a mark on the target; the static is read by `_attack_refusal`
        target = targets[0]
        owner_of = state.objects[target].owner
        last = state.turn + (1 if state.active != owner_of else 2)  # through its controller's next turn
        mark = Temp(target, CANT_ATTACK, last, UNTIL_TURN, event["card"])
        if is_unit(state, target) and mark not in state.temps:
            ctx.events.append({**event, "target": target, "through_turn": last})
            state.temps.append(mark)
    elif eff.do == DAMAGE_CORE:
        ctx.events.append(event)
        _deal(state, ctx, obj.id, their.core, n, cause=event["card"])
    elif eff.do == SCRAP_THEIR_TOP:
        for _ in range(n):
            if not their.library:
                break
            top = their.library[0]
            ctx.events.append({**event, "scrapped": _name(state, top), "from": their.id})
            _to_heap(state, top)
    elif eff.do == EXTRA_TICK:
        ctx.events.append({**event, "on": their.id})
        state.temps.append(Temp(their.core, EXTRA_TICK, n, UNTIL_NEXT_TICK, event["card"]))
    elif eff.do == BOOT_COMPUTE:
        ctx.events.append(event)
        state.temps.append(Temp(seat.core, BOOT_COMPUTE, n, UNTIL_NEXT_BOOT, event["card"]))
    elif eff.do == DAMAGE_SOURCE:  # row 70: nothing when what dealt the damage is not a unit on the floor
        dealt_by = info.get("dealt_by")
        if dealt_by in state.objects and is_unit(state, dealt_by):
            ctx.events.append({**event, "target": dealt_by})
            _deal(state, ctx, obj.id, dealt_by, n, cause=event["card"])
    else:  # pragma: no cover - HONEST lists the verbs above
        raise ValueError(f"{event['card']}: no resolver for {eff.do!r}")


# ── Choices asked while an effect resolves (row 23) ──────────────────────────


def _resolve_choosing(state: State, ctx: _Ctx, trig: dict, eff: Effect, targets: tuple[str, ...]) -> None:
    """A verb that may need its controller's choice. With its target already chosen it just acts; otherwise
    its options are counted: none does nothing, one is taken without asking, more stop the game at a choice."""
    src = trig["source"]
    owner = state.objects[src].owner
    seen = state.seats[owner].library[:eff.n] if eff.do == SCRY else []
    record = {"seat": owner, "source": src, "effect": trig["effect"], "info": _json_copy(trig["info"]),
              "seen": list(seen), "play": None}
    if targets:
        _finish(state, ctx, record, targets, ())
        return
    options = _choice_actions(state, record)
    if len(options) == 1:
        _finish(state, ctx, record, options[0].targets, options[0].modes)
    elif options:
        state.choice = record
        ctx.events.append({"kind": "choice", "seat": record["seat"], "card": _name(state, src), "source": src,
                           "do": eff.do, "options": len(options)})


def _by_name(state: State, ids: Iterable[str]) -> list[str]:
    """The first card of each name, in order: options for cards in a hand, a scrap heap or a library."""
    seen, out = set(), []
    for oid in ids:
        name = _name(state, oid)
        if name not in seen:
            seen.add(name)
            out.append(oid)
    return out


def _choice_actions(state: State, record: dict) -> list[Action]:
    """The `choose` actions of a choice, the plainest (do nothing, where it may) first."""
    src = record["source"]
    eff = all_effects(_card(state, src))[record["effect"]]
    seat = state.seats[record["seat"]]

    def choose(label: str, targets: tuple[str, ...] = (), modes: tuple[int, ...] = ()) -> Action:
        return _act("choose", label, src, targets=targets, modes=modes)

    if eff.do == SCRAP_FROM_HAND:
        return [choose("Keep your hand")] + [choose(f"Scrap {_name(state, o)} from your hand", (o,))
                                             for o in _by_name(state, seat.hand)]
    if eff.do == RETURN_TO_HAND:
        kind = eff.condition.kind or TRANSIENT
        return [choose(f"Return {_name(state, o)} to your hand", (o,))
                for o in _by_name(state, (o for o in seat.scrap_heap if _card(state, o).kind == kind))]
    if eff.do == MAY_SCRAP_TOP:
        if not seat.library:
            return []
        return [choose("Keep your top card", modes=(0,)), choose("Scrap your top card", modes=(1,))]
    if eff.do == READY_ADD_ON:
        spent = [o for o in seat.floor if _card(state, o).kind == ADD_ON and state.objects[o].exhausted
                 and (not eff.condition.on_this or state.objects[o].host == src)]
        if eff.n <= 1:
            return [choose(f"Ready {_part_label(state, o)}", (o,)) for o in spent]
        sets = [tuple(spent)] if len(spent) <= eff.n else list(combinations(spent, eff.n))  # row 66
        return [choose("Ready " + _and([_part_label(state, o) for o in s]), s) for s in sets if s]
    if eff.do == MAY_EXHAUST:
        ready = [o for o in seat.floor if _card(state, o).kind == ADD_ON and not state.objects[o].exhausted]
        return ([choose("Exhaust nothing")] if ready else []) + [
            choose(f"Exhaust {_part_label(state, o)}", (o,)) for o in ready]
    if eff.do == SCRY:
        if not record["seen"]:
            return []
        return [choose(label, kept) for kept, label in _scry_options(state, record["seen"])]
    if eff.do == ATTACH_PART:  # row 44: one option per object, as floor options are
        parts = [o for o in seat.floor if _card(state, o).kind in PARTS and state.objects[o].host is None
                 and _matches(eff.condition, _card(state, o)) and not (eff.condition.other and o == src)]
        pairs = [choose(f"Attach {_name(state, p)} to {_name(state, ch)}", (p, ch)) for p in parts
                 for ch in _chassis_on_floor(state, seat.id) if _has_room(state, ch, _card(state, p))]
        return ([choose("Attach nothing")] if eff.may and pairs else []) + pairs
    raise ValueError(f"{eff.do!r} asks no choice")  # pragma: no cover - CHOOSES lists the verbs above


def _part_label(state: State, oid: str) -> str:
    host = state.objects[oid].host
    return _name(state, oid) + (f" on {_name(state, host)}" if host else " (solo)")


def _and(names: list[str]) -> str:
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]


def _scry_options(state: State, seen: list[str]) -> list[tuple[tuple[str, ...], str]]:
    """Each way to scry `seen` (top first): the cards kept on top, top first, and a label. Orders that read the same
    by name are one option; keeping everything as it is comes first."""
    names = [_name(state, o) for o in seen]
    out, done = [], set()
    for k in range(len(seen), -1, -1):
        for order in permutations(range(len(seen)), k):
            by_name = tuple(names[i] for i in order)
            if by_name in done:
                continue
            done.add(by_name)
            free = list(seen)
            kept = []
            for name in by_name:  # the first card of each name not yet used
                pick = next(o for o in free if _name(state, o) == name)
                free.remove(pick)
                kept.append(pick)
            rest = [_name(state, o) for o in free]
            if not kept:
                label = f"Scrap {_and(rest)}"
            else:
                label = "Keep " + ", then ".join(by_name) + " on top" + (f"; scrap {_and(rest)}" if rest else "")
            out.append((tuple(kept), label))
    return out


def _answer(state: State, ctx: _Ctx, a: Action) -> None:
    """Finish the effect that asked, then the rest of the Transient it stopped, if it stopped one."""
    record = state.choice
    state.choice = None
    _finish(state, ctx, record, a.targets, a.modes)
    play = record["play"]
    if play is not None:
        _resolve_transient(state, ctx, record["seat"], record["source"], play["targets"], play["next"])


def _do(state: State, ctx: _Ctx, seat_id: str, verb: str, n: int, card: str, src: Optional[str] = None,
        info: Optional[dict] = None) -> None:
    """A plain verb with its event: an effect's own, or what it does after its choice ("If you do, draw a card") or
    after its verb ("gain 1 scrap and ...")."""
    if verb == DRAW:
        drawn = _draw(state, seat_id, n)
        ctx.events.append({"kind": "draw", "seat": seat_id, "drew": len(drawn), "card": card})
    elif verb == GAIN_COMPUTE:
        state.seats[seat_id].compute += n
        ctx.events.append({"kind": "compute", "seat": seat_id, "gained": n, "card": card})
    elif verb == CORE_INTEGRITY:  # row 53: up to the Core's printed integrity; an event only when it rises
        seat = state.seats[seat_id]
        gained = max(0, min(_card(state, seat.core).core_integrity, seat.integrity + n) - seat.integrity)
        if gained:
            seat.integrity += gained
            ctx.events.append({"kind": "integrity", "seat": seat_id, "gained": gained, "card": card})
    elif verb == COMBAT_DAMAGE:
        host = state.objects[src].host or (info or {}).get("host")
        if host is not None and state.objects[host].zone == FLOOR:
            state.temps.append(Temp(host, COMBAT_DAMAGE, n, UNTIL_END_OF_COMBAT, card))
    else:  # pragma: no cover - the data's `then` holds no other verb
        raise ValueError(f"{card}: no resolver for {verb!r} after a choice")


def _to_hand(state: State, oid: str) -> None:
    obj = state.objects[oid]
    _remove_from_zone(state, oid)
    obj.zone = HAND
    state.seats[obj.owner].hand.append(oid)


def _to_heap(state: State, oid: str) -> None:
    obj = state.objects[oid]
    _remove_from_zone(state, oid)
    obj.zone = SCRAP_HEAP
    state.seats[obj.owner].scrap_heap.append(oid)


def _finish(state: State, ctx: _Ctx, record: dict, targets: tuple[str, ...], modes: tuple[int, ...]) -> None:
    """Do what a choosing verb does with the cards or the answer chosen. Writes the effect event only when the
    state changes (row 35): a declined "may" writes none."""
    src = record["source"]
    eff = all_effects(_card(state, src))[record["effect"]]
    owner = record["seat"]
    card = _name(state, src)
    event = {"kind": "effect", "card": card, "source": src, "do": eff.do, "when": eff.when, "seat": owner}
    if eff.do == SCRAP_FROM_HAND:
        if not targets or state.objects[targets[0]].zone != HAND:
            return
        ctx.events.append({**event, "scrapped": _name(state, targets[0])})
        _to_heap(state, targets[0])
        _do(state, ctx, owner, eff.then, eff.then_n, card)
    elif eff.do == RETURN_TO_HAND:
        target = state.objects[targets[0]]
        if target.zone != (eff.targets[0].zone if eff.targets else SCRAP_HEAP):
            return
        if target.zone == FLOOR:  # row 45: its parts stay, solo; it leaves fresh; nothing is destroyed
            ctx.events.append({**event, "returned": _name(state, target.id), "solo": list(target.parts)})
            for p in target.parts:
                state.objects[p].host = None
            target.parts = []
            _leave_floor(state, target.id, to=HAND)
        else:
            ctx.events.append({**event, "returned": _name(state, target.id)})
            _to_hand(state, target.id)
    elif eff.do == ATTACH_PART:
        if not targets:  # "Attach nothing"
            return
        part, chassis = targets
        ctx.events.append({**event, "attached": _name(state, part), "host": chassis})
        ctx.events.append({"kind": "attach", "seat": owner, "obj": part, "card": _name(state, part), "host": chassis})
        _attach(state, ctx, part, chassis)
    elif eff.do == MAY_SCRAP_TOP:
        seat = state.seats[owner]
        if modes != (1,) or not seat.library:
            return
        top = seat.library[0]
        ctx.events.append({**event, "scrapped": _name(state, top)})
        _to_heap(state, top)
        if _matches(eff.condition, _card(state, top)):
            _do(state, ctx, owner, eff.then, eff.then_n, card)
    elif eff.do == READY_ADD_ON:
        for oid in targets:  # one event per add-on readied
            part = state.objects[oid]
            if part.zone == FLOOR and part.exhausted:
                ctx.events.append({**event, "readied": _name(state, oid)})
                part.exhausted = False
    elif eff.do == MAY_EXHAUST:
        part = state.objects[targets[0]] if targets else None
        if part is None or part.zone != FLOOR or part.exhausted:  # "Exhaust nothing"
            return
        ctx.events.append({**event, "exhausted": _name(state, part.id)})
        part.exhausted = True
        _do(state, ctx, owner, eff.then, eff.then_n, card, src, record["info"])
    elif eff.do == SCRY:  # the look is the effect: it writes its event whenever it saw a card
        seat = state.seats[owner]
        seen = record["seen"]
        scrapped = [o for o in seen if o not in targets]
        ctx.events.append({**event, "kept": len(targets), "scrapped": [_name(state, o) for o in scrapped]})
        seat.library = list(targets) + seat.library[len(seen):]
        for o in scrapped:
            state.objects[o].zone = SCRAP_HEAP
            seat.scrap_heap.append(o)


def _settle(state: State, ctx: _Ctx) -> None:
    """Check lethal damage and the Cores, then resolve waiting triggers one at a time, until none wait or a
    choice stops them. While a choice waits nothing is checked, unless a Core is at 0: the game ends at once."""
    while True:
        if state.choice is not None and all(state.seats[s].integrity > 0 for s in state.order):
            break
        _state_check(state, ctx)
        if state.result is not None or state.choice is not None or not state.waiting:
            break
        trigger = state.waiting.pop(0)
        ctx.mark = 0
        _resolve(state, ctx, trigger)
    ctx.mark = 0


def _state_check(state: State, ctx: _Ctx) -> None:
    while True:
        lethal = [o for s in state.order for o in state.seats[s].floor
                  if is_unit(state, o) and state.objects[o].damage >= effective_integrity(state, o)]
        if not lethal:
            break
        found: list[dict] = []
        doomed: list[tuple[str, Optional[str]]] = []  # (object, the chassis whose cascade took it)
        for oid in lethal:
            doomed.append((oid, None))
            doomed += [(p, oid) for p in state.objects[oid].parts]
        for oid, cascade in doomed:
            found += [_trig(oid, i) for i, eff in enumerate(all_effects(_card(state, oid))) if eff.when == DESTROYED]
        gone = {oid for oid, _ in doomed}
        for oid in lethal:  # row 63: from its controller's Core and floor; a card destroyed in this step gets nothing
            if _card(state, oid).kind != CHASSIS:
                continue
            seat = state.seats[state.objects[oid].owner]
            found += [_trig(sid, i, chassis=oid) for sid in [seat.core] + seat.floor if sid not in gone
                      for i, eff in enumerate(all_effects(_card(state, sid))) if eff.when == CHASSIS_DESTROYED]
        for oid in lethal:
            by = ctx.hits.get(oid)
            if _card(state, oid).kind != CHASSIS or by is None or state.objects[by].zone != FLOOR:
                continue
            for pid in state.objects[by].parts:
                found += [_trig(pid, i, victim=oid)
                          for i, eff in enumerate(all_effects(_card(state, pid))) if eff.when == HOST_DESTROYS]
        for oid, cascade in doomed:
            ctx.events.append({"kind": "destroyed", "seat": state.objects[oid].owner, "obj": oid,
                               "card": _name(state, oid), "by": None if cascade else ctx.hits.get(oid),
                               "cascade_from": cascade})
        for oid, cascade in reversed(doomed):
            if state.objects[oid].zone == FLOOR:
                _leave_floor(state, oid)
        _push(state, ctx, found)
    ctx.hits.clear()
    lost = [s for s in state.order if state.seats[s].integrity <= 0]
    if lost:
        winner = None if len(lost) == 2 else _other(state, lost[0])
        cause = ctx.core_cause.get(lost[0], "damage")
        state.result = Outcome(winner, cause, state.turn)
        state.phase = OVER
        if state.choice is not None and state.choice["play"] is not None:  # a Transient stopped mid-play
            stopped = state.objects[state.choice["source"]]
            stopped.zone = SCRAP_HEAP
            state.seats[stopped.owner].scrap_heap.append(stopped.id)
        state.waiting, state.choice = [], None  # row 36: what waits dies with the game
        ctx.events.append({"kind": "game_over", "winner": winner, "cause": cause, "turn": state.turn})


# ── The turn ─────────────────────────────────────────────────────────────────


def _advance(state: State, ctx: _Ctx) -> None:
    """Run the automatic steps until a seat has a decision or the game is over."""
    _settle(state, ctx)
    while state.result is None and state.choice is None and state.phase in _AUTOMATIC:
        _AUTOMATIC[state.phase](state, ctx)
        _settle(state, ctx)


def _boot(state: State, ctx: _Ctx) -> None:
    state.turn += 1
    state.active = state.order[(state.turn - 1) % 2]
    seat = state.seats[state.active]
    locked, seat.add_ons_locked = seat.add_ons_locked, False  # the lock is used up at this Boot (row 30)
    for oid in seat.floor:
        if not (locked and _card(state, oid).kind == ADD_ON):
            state.objects[oid].exhausted = False
    seat.compute = min(COMPUTE_CAP, COMPUTE_BASE + state.turn)
    ctx.events.append({"kind": "turn", "turn": state.turn, "seat": state.active, "compute": seat.compute})
    if locked:
        ctx.events.append({"kind": "locked", "seat": state.active,
                           "kept_exhausted": [o for o in seat.floor if state.objects[o].exhausted]})
    waiting = [t for t in state.temps if t.obj == seat.core and t.stat == BOOT_COMPUTE]  # row 64
    if waiting:
        state.temps = [t for t in state.temps if not (t.obj == seat.core and t.stat == BOOT_COMPUTE)]
        for t in waiting:
            seat.compute += t.n
            ctx.events.append({"kind": "compute", "seat": seat.id, "gained": t.n, "card": t.source})
    _moment(state, ctx, state.active, START_OF_BOOT)
    if len(seat.hand) < HAND_SIZE and seat.library:
        state.phase = ALLOCATE
    else:
        state.phase = DEATHCLOCK


def _deathclock(state: State, ctx: _Ctx) -> None:
    if state.deathclock is None:
        if any(len(state.seats[s].library) <= DEATHCLOCK_LIBRARY for s in state.order):
            state.deathclock = 0
            ctx.events.append({"kind": "deathclock", "started": True, "damage": 0})
    else:
        amount = DEATHCLOCK_FIRST_DAMAGE * DEATHCLOCK_GROWTH ** state.deathclock
        state.deathclock += 1
        ctx.events.append({"kind": "deathclock", "started": False, "damage": amount})
        for s in state.order:
            core = state.seats[s].core
            _deal(state, ctx, core, core, amount, cause="deathclock")
        marks = [t for t in state.temps if t.stat == EXTRA_TICK]  # row 62: once more per mark, then used up
        state.temps = [t for t in state.temps if t.stat != EXTRA_TICK]
        for t in marks:
            for _ in range(t.n):
                ctx.events.append({"kind": "extra_tick", "seat": state.objects[t.obj].owner, "card": t.source,
                                   "damage": amount})
                _deal(state, ctx, t.obj, t.obj, amount, cause=t.source)
    state.phase = ASSEMBLE


def _begin_combat(state: State, ctx: _Ctx) -> None:
    if state.turn <= NO_COMBAT_TURNS or all(_attack_refusal(state, state.active, o) is not None
                                            for o in _ready_units(state, state.active)):
        ctx.events.append({"kind": "combat_skipped", "seat": state.active})
        _enter_reassemble(state, ctx)
    else:
        state.phase = ATTACK


def _blockers(state: State, ctx: _Ctx) -> None:
    state.phase = BLOCK if _ready_units(state, _other(state, state.active)) else DAMAGE


def _damage_step(state: State, ctx: _Ctx) -> None:
    _combat_damage(state, ctx)
    state.phase = END_COMBAT


def _end_combat(state: State, ctx: _Ctx) -> None:
    state.temps = [t for t in state.temps if t.until != UNTIL_END_OF_COMBAT]
    state.attackers = []
    state.blocks = {}
    _enter_reassemble(state, ctx)


def _enter_reassemble(state: State, ctx: _Ctx) -> None:
    state.phase = REASSEMBLE
    _moment(state, ctx, state.active, START_OF_REASSEMBLE)


def _turn_end(state: State, ctx: _Ctx) -> None:
    """The end of the active seat's turn: its triggers read this turn's plays, which Cleanup then resets."""
    _moment(state, ctx, state.active, END_OF_YOUR_TURN)
    state.phase = CLEANUP


def _cleanup(state: State, ctx: _Ctx) -> None:
    state.temps = [t for t in state.temps
                   if t.until != UNTIL_END_OF_TURN and not (t.until == UNTIL_TURN and t.n <= state.turn)]
    for s in state.order:
        state.seats[s].played = {}
        state.seats[s].discounts = []
    state.once = []
    state.phase = BOOT


_AUTOMATIC = {BOOT: _boot, DEATHCLOCK: _deathclock, BEGIN_COMBAT: _begin_combat, BLOCKERS: _blockers,
              DAMAGE: _damage_step, END_COMBAT: _end_combat, TURN_END: _turn_end, CLEANUP: _cleanup}


# ── Rules text, rendered from the effects ────────────────────────────────────

_NOUN = {CHASSIS: "chassis", WEAPON: "weapon", ADD_ON: "add-on", TRANSIENT: "transient", STRUCTURE: "structure",
         CORE: "Core", PART: "part"}
_PLURAL = {CHASSIS: "chassis", WEAPON: "weapons", ADD_ON: "add-ons", TRANSIENT: "transients",
           STRUCTURE: "structures", CORE: "Cores", PART: "parts"}
_COUNT_WORDS = {2: "two", 3: "three", 4: "four", 5: "five"}
_DURATION = {UNTIL_END_OF_TURN: " until end of turn", UNTIL_END_OF_COMBAT: " until end of combat", "": ""}


def _cap(text: str) -> str:
    return text[:1].upper() + text[1:]


def _cond_suffix(cond: Condition) -> str:
    bits = [_KEYWORD_NAMES[cond.keyword]] if cond.keyword else []
    if cond.min_printed_integrity is not None:
        bits.append(f"printed integrity {cond.min_printed_integrity} or more")
    if cond.max_printed_cost is not None:
        bits.append(f"printed cost {cond.max_printed_cost} or less")
    if cond.min_power is not None:
        bits.append(f"{cond.min_power} or more power")
    return " with " + " and ".join(bits) if bits else ""


def _target_phrase(t: Target) -> str:
    noun = " or ".join("Core" if k == CORE else _NOUN[k] for k in t.kinds)
    if t.zone == HAND:
        return f"a target {noun} card from your hand"
    if t.zone == SCRAP_HEAP:
        return f"a target {noun} card from your scrap heap"
    if t.room_for_source:
        return f"another target {noun} of yours with room for it"
    if t.whose == THEIRS:
        return f"a target {noun} of your opponent's"
    return f"a target {noun} of yours" if t.whose == "yours" else f"a target {noun}"


def _prefix(eff: Effect) -> str:
    prefix = _moment_words(eff)
    if eff.once_each_turn and prefix.startswith("Whenever "):
        prefix = "Once each turn, when " + prefix[len("Whenever "):]
    if eff.check is not None and not eff.instead:
        if eff.when == STATIC:
            return f"While {_check_phrase(eff.check)}, "
        prefix += ("if " if prefix else "If ") + _check_phrase(eff.check) + ", "
    return prefix


def _check_phrase(check: Check) -> str:
    noun, plural = _NOUN.get(check.kind, ""), _PLURAL.get(check.kind, "")
    if check.test == IF_PLAYED:
        return f"you played a {noun} this turn" if check.n == 1 else f"you played {check.n} or more {plural} this turn"
    if check.test == IF_PLAYED_NONE:
        return f"you played no {plural} this turn"
    if check.test == IF_IN_HEAP:
        return f"{check.n} or more {plural} are in your scrap heap"
    if check.test == IF_HOST_DAMAGE:
        return f"its host has {check.n} or more damage"
    if check.test == IF_CONTROL:
        what = f" with {_KEYWORD_NAMES[check.keyword]}" if check.keyword else ""
        spent = "exhausted " if check.exhausted else ""
        if check.other and check.n == 1 and check.most is None:
            return f"you control another {spent}{noun}{what}"
        count = (f"{check.n} or more" if check.most is None else
                 f"{check.n} or {check.most}" if check.most == check.n + 1 else f"{check.n} to {check.most}")
        return f"you control {count}{' other' if check.other else ''} {spent}{plural}{what}"
    if check.test == IF_HOST_HAS:
        return f"its host has {_KEYWORD_NAMES[check.keyword]}"
    if check.test == IF_HOST_PARTS:
        if check.exhausted:
            return f"{check.n} or more {plural} attached to its host are exhausted"
        return f"its host has {check.n} or more {plural} attached"
    if check.test == IF_DEATHCLOCK:
        return "the deathclock has started"
    raise ValueError(f"no words for the check {check.test!r}")


def _moment_words(eff: Effect) -> str:
    if eff.when in (PLAY_TRANSIENT, PLAY_CHASSIS):
        noun = _NOUN[TRANSIENT if eff.when == PLAY_TRANSIENT else CHASSIS]
        what = f"your first {noun} each turn" if eff.condition.first_each_turn else f"a {noun}"
        return f"Whenever you play {what}, "
    if eff.when == PART_ATTACHED:
        return f"Whenever a {_NOUN.get(eff.condition.kind, 'part')} is attached to one of your chassis, "
    if eff.when == HOST_UNBLOCKED:
        return "Whenever its host attacks and isn't blocked, "
    if eff.when == UNBLOCKED:
        return "Whenever this attacks and isn't blocked, "
    if eff.when == HOST_BLOCKS:
        return "Whenever its host blocks, "
    if eff.when == CHASSIS_DESTROYED:
        return f"Whenever {'another' if eff.condition.other else 'a'} chassis of yours is destroyed, "
    if eff.when == START_OF_BOOT:
        return "At the start of your Boot, "
    if eff.when == START_OF_REASSEMBLE:
        return "At the start of your Reassemble, "
    if eff.when == END_OF_YOUR_TURN:
        return "At the end of your turn, "
    if eff.when == THIS_ATTACHED:
        return "Whenever this is attached to a chassis, "
    if eff.when == ABSORBS:
        return "Whenever this prevents damage, "
    if eff.when == ENTERS:
        return "When this enters your floor, "
    if eff.when == CHASSIS_ENTERS:
        return f"Whenever a {_NOUN[eff.condition.kind or CHASSIS]}{_cond_suffix(eff.condition)} enters your floor, "
    if eff.when == ATTACHED_TO_THIS:
        return f"Whenever a {_NOUN.get(eff.condition.kind, 'part')} is attached to this, "
    if eff.when == HOST_ATTACKS:
        return "Whenever its host attacks, "
    if eff.when == DESTROYED:
        return "When this is destroyed, "
    if eff.when == HOST_DESTROYS:
        return "Whenever its host destroys a chassis, "
    if eff.when == ACTIVATED:
        c = eff.cost
        bits = ([c.phase.capitalize()] if c.phase else []) + ([f"pay {c.compute} compute"] if c.compute else [])
        bits += ([f"pay {c.scrap} scrap"] if c.scrap else []) + (["exhaust this"] if c.exhaust_self else [])
        bits += ["exhaust its host"] if c.exhaust_host else []
        return _cap(", ".join(bits)) + ": "
    return ""


def _bonus_phrase(eff: Effect) -> str:
    static = eff.when == STATIC
    if eff.applies == SELF:
        subject, plural = "this", False
    elif eff.applies == HOST:
        subject, plural = "its host", False
    elif eff.applies == TARGET:
        subject, plural = _target_phrase(eff.targets[0]), False
    elif eff.applies == ENTERED:
        subject, plural = "it", False
    else:
        other = "other " if eff.condition.other else ""
        subject = f"your {other}{_PLURAL[eff.condition.kind or CHASSIS]}{_cond_suffix(eff.condition)}"
        plural = True
    verb = ("have" if plural else "has") if static else ("get" if plural else "gets")
    per = " for each weapon attached to it" if eff.per == PER_ATTACHED_WEAPON else ""
    bonus = f"+{eff.n}/+{eff.n}" if eff.do == POWER_AND_INTEGRITY else f"+{eff.n} {eff.do}"
    return f"{subject} {verb} {bonus}{per}{_DURATION[eff.duration]}"


def _discount_sentence(eff: Effect) -> str:
    per = " for each scrap in your pool" if eff.per == PER_SCRAP else ""
    tail = f" {eff.n} less{per} (min {eff.floor})."
    if eff.applies == SELF:
        return "This costs" + tail
    noun = eff.condition.kind or CHASSIS
    if eff.condition.first_each_turn:
        return f"The first {_NOUN[noun]} you play each turn costs" + tail
    return f"Your {_PLURAL[noun]}{_cond_suffix(eff.condition)} cost" + tail


def _effect_phrase(eff: Effect) -> str:
    """The effect's own words, starting in lower case; the trigger's words go before it. A `then` on a verb that
    asks nothing follows it ("gain 1 scrap and your Core gains 1 integrity ...")."""
    phrase = _verb_phrase(eff)
    if eff.then and eff.do not in _THEN_INSIDE:
        phrase += " and " + _then_phrase(eff)
    return phrase


def _verb_phrase(eff: Effect) -> str:
    if eff.do == GAIN_SCRAP:
        return f"gain {eff.n} scrap"
    if eff.do == DRAW:
        return "draw a card" if eff.n == 1 else f"draw {eff.n} cards"
    if eff.do == ADD_COUNTER:  # each counter adds 1
        what = "it" if eff.applies == ENTERED else "this"
        if eff.n == 1:
            return f"put a +1 {eff.counter} counter on {what}"
        return f"put {_COUNT_WORDS.get(eff.n, str(eff.n))} +1 {eff.counter} counters on {what}"
    if eff.do in _STATS_OF:
        return _bonus_phrase(eff)
    if eff.do == ATTACH_PART:
        which = "another" if eff.condition.other else "a"
        text = f"attach {which} solo {_NOUN.get(eff.condition.kind, 'part')} of yours to a chassis of yours with room for it"
        if eff.when == ACTIVATED:  # refused with no pair (row 68), so "if you can" says nothing
            return text
        return f"you may {text}" if eff.may else f"{text}, if you can"
    if eff.do == SCRAP_TOP:
        text = "put the top card of your library into your scrap heap"
        if eff.may:
            text += f". If it is a {_NOUN[eff.condition.kind or CHASSIS]}, you may put it onto your floor instead"
        return text
    if eff.do == PUT_ONTO_FLOOR:
        return f"put {_target_phrase(eff.targets[0])} onto your floor" + (", exhausted" if eff.exhausted else "")
    if eff.do == MOVE_SELF:
        return f"move this from its chassis to {_target_phrase(eff.targets[0])}"
    if eff.do == DEAL_DAMAGE:
        return f"deal {eff.n} damage to {_target_phrase(eff.targets[0])}"
    if eff.do == DEAL_POWER_DAMAGE:
        return (f"{_target_phrase(eff.targets[0])} deals damage equal to its effective power to "
                f"{_target_phrase(eff.targets[1])}")
    if eff.do == READY_SELF:
        return "ready this"
    if eff.do == COMBAT_DAMAGE:
        return f"its host deals +{eff.n} combat damage this combat"
    if eff.do == SHIELD:
        return f"prevent the next {eff.n} damage that would be dealt to it"
    if eff.do == RETURN_TO_HAND:
        if eff.targets:
            return f"return {_target_phrase(eff.targets[0])} to your hand"
        return f"return a {_NOUN[eff.condition.kind or TRANSIENT]} card from your scrap heap to your hand"
    if eff.do == SCRAP_FROM_HAND:
        return "you may put a card from your hand into your scrap heap. If you do, " + _then_phrase(eff)
    if eff.do == SCRY:
        return f"scry {eff.n}"
    if eff.do == MAY_SCRAP_TOP:
        return ("you may put the top card of your library into your scrap heap. "
                f"If it is a {_NOUN[eff.condition.kind or TRANSIENT]}, " + _then_phrase(eff))
    if eff.do == READY_ADD_ON:
        if eff.n > 1:
            return f"ready up to {eff.n} exhausted add-ons of yours"
        return "ready an exhausted add-on " + ("attached to this" if eff.condition.on_this else "of yours")
    if eff.do == MAY_EXHAUST:
        return "you may exhaust a ready add-on of yours. If you do, " + _then_phrase(eff)
    if eff.do == CORE_INTEGRITY:
        return f"your Core gains {eff.n} integrity (up to its printed integrity)"
    if eff.do == HOST_SHIELD:
        return f"prevent the next {eff.n} damage that would be dealt to its host this combat"
    if eff.do == CANT_ATTACK:
        if eff.targets:
            whose = "your opponent's" if eff.targets[0].whose == THEIRS else "its controller's"
            return f"{_target_phrase(eff.targets[0])} can't attack until the end of {whose} next turn"
        return ("this" if eff.applies == SELF else "its host") + " can't attack"
    if eff.do == ATTACK_TAX:
        noun = _NOUN[eff.condition.kind or CHASSIS] + _cond_suffix(eff.condition)
        return f"your opponent pays {eff.n} compute for each {noun} they attack with"
    if eff.do == DAMAGE_CORE:
        return f"deal {eff.n} damage to your opponent's Core"
    if eff.do == SCRAP_THEIR_TOP:
        top = "the top card" if eff.n == 1 else f"the top {eff.n} cards"
        return f"put {top} of your opponent's library into their scrap heap"
    if eff.do == EXTRA_TICK:
        times = "once more" if eff.n == 1 else f"{eff.n} more times"
        return f"the next deathclock tick deals its damage to your opponent's Core {times}"
    if eff.do == BOOT_COMPUTE:
        return f"gain {eff.n} compute at your next Boot"
    if eff.do == DAMAGE_SOURCE:
        return f"deal {eff.n} damage to the unit that dealt it"
    if eff.do == REMOVE_DAMAGE:
        return f"remove all damage from {_target_phrase(eff.targets[0])}"
    if eff.do == GAIN_COMPUTE:
        return f"gain {eff.n} compute"
    if eff.do == DEAL_WEAPON_DAMAGE:
        return (f"{_target_phrase(eff.targets[0])} deals damage equal to the number of weapons attached to it to "
                f"{_target_phrase(eff.targets[1])}")
    if eff.do == LOCK_ADD_ONS:
        return "your opponent's add-ons don't ready at their next Boot"
    if eff.do == NEXT_DISCOUNT:
        return (f"the next {_NOUN[eff.condition.kind or TRANSIENT]} you play this turn costs {eff.n} less "
                f"(min {eff.floor})")
    raise ValueError(f"no words for {eff.do!r}")


def _then_phrase(eff: Effect) -> str:
    return _effect_phrase(Effect(RESOLVES, eff.then, eff.then_n))


def effect_text(eff: Effect) -> str:
    """One effect as rules text: one or more whole sentences."""
    if eff.do == DISCOUNT:
        return _discount_sentence(eff)
    if eff.do == ARMOR:
        return f"When damage would be dealt to its host while this is ready, prevent up to {eff.n} of it and exhaust this."
    if eff.do == SCRAP_COST:
        return f"As you play this, pay {eff.n} scrap."
    if eff.do == PLAY_ONLY_IF:
        return f"Play this only if {_check_phrase(eff.check)}."
    if eff.do == OWN_BONUSES:
        return "While this is solo, it is a 1/1 plus its own bonuses."
    prefix = _prefix(eff)
    phrase = _effect_phrase(eff)
    text = (prefix + phrase if prefix else _cap(phrase)) + "."
    if eff.check is not None and eff.instead:  # one number per sentence, so the wiki's verb floor reads each
        text += f" If {_check_phrase(eff.check)}, {_effect_phrase(replace(eff, n=eff.instead))} instead."
    return text


def keyword_text(kw: Keyword) -> str:
    return f"{_KEYWORD_NAMES[kw.name]}{f' {kw.n}' if kw.n else ''}."


def rules_text(card: Card) -> str:
    """The card's rules text: its keywords, then its effects, from the data the resolver runs."""
    return " ".join([keyword_text(kw) for kw in card.keywords] + [effect_text(e) for e in card.effects])


def _scry_reminder(n: int) -> str:
    if n == 1:
        return "To scry 1, look at the top card of your library. You may put it into your scrap heap."
    return (f"To scry {n}, look at the top {n} cards of your library. Put any of them into your scrap heap and the "
            "rest back on top in any order.")


def reminder_text(card: Card) -> str:
    """What each keyword does, rendered from the effects the keyword stands for, then what scry means."""
    parts = [effect_text(e) for kw in card.keywords for e in _keyword_effects(kw)]
    scries = [e.n for e in card.effects if e.do == SCRY]
    parts += [_scry_reminder(n) for n in dict.fromkeys(scries)]
    return " ".join(parts)
