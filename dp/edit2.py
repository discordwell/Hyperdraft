exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
sub('src/engine/depths_core.py', [
('''        if side.shots and boat.side == self.active and ("pack" in keys or self.standing(boat.side, "all pack")):
            power += side.shots
''','''        if side.shots and boat.side == self.active:
            power += side.shots * (("pack" in keys) + self.standing(boat.side, "all pack"))
'''),
('''        if aim == "own boat":
            return [(b.id,) for b in mine if not b.is_flag]
''',''),
])
sub('src/ai/depths/port.py', [
('''    if kind == "fire":
        said = f"{name} fires at {named(sea, other, viewer)}: {_toll(other, sea.reach(boat, other.depth))}"
        return said + (", and stays dark (1 Sonar)" if own else ", unseen") if move.dark else said
''','''    if kind == "fire":
        said = f"{name} fires at {named(sea, other, viewer)}: {_toll(other, sea.reach(boat, other.depth))}"
        if in_the_way(sea, boat, other) if own else sea.in_the_way(boat, other):
            said += UNLESS
        return said + (", and stays dark (1 Sonar)" if own else ", unseen") if move.dark else said
'''),
('''# ---------------------------------------------------------------- words
''','''# ---------------------------------------------------------------- words
UNLESS = " unless it is guarded"  # a shot's damage, while somebody may step in


'''),
('''    """The boats that may guard this shot as far as the shooter's side can tell: a dark shape counts where it lies."""
    low, high''','''    """The boats that may guard this shot as far as the shooter's side can tell: a dark shape counts where it lies."""
    if sea.unanswered(shooter):
        return []
    low, high'''),
('''def _guard_unsure(sea: Sea, move: Move, me: int) -> bool:
    """Whether a dark shape decides if anybody can guard: then what happens next tells what it is."""
    if sea.sides[me].unanswerable or sea.boats[move.source].has("drone") and sea.standing(me, "air cover"):
        return False
''','''def _guard_unsure(sea: Sea, move: Move) -> bool:
    """Whether a dark shape decides if anybody can guard: then what happens next tells what it is."""
'''),
('_guard_unsure(sea, move, me)','_guard_unsure(sea, move)'),
('''        elif kind == "launch":
            why = "There is no room at its depths"
        else:
            why = {"dark enemy": "The enemy has no dark boat", "seen enemy": "You see no enemy boat",
                   "own boat": "You have no other boat than the Flagship", "own empty boat": "All your boats are loaded",
                   "own damaged boat": "None of your boats is damaged",
                   "own boat at Crush"''','''        elif kind == "launch":
            why = "There is no room at its depths"
        elif card.idle is not None and card.idle(sea, me):
            why = card.idle(sea, me)
        else:
            why = {"dark enemy": "The enemy has no dark boat", "seen enemy": "You see no enemy boat",
                   "enemy depth": "The enemy has no boat", "own empty boat": "All your boats are loaded",
                   "own boat below or empty": "You have no other boat that could rise or load",
                   "own boat at Crush"'''),
])
sub('src/table/games/depths.py', [
('''from src.ai.depths.port import PORT, SIDE, DepthsGame, heard, in_the_way
''','''from src.ai.depths.port import PORT, SEATS, SIDE, DepthsGame, heard, in_the_way
''') if False else ('''from src.engine.depths_core import DEPTH_NAMES, Boat, Card, Sea
''','''from src.engine.depths_core import DEPTH_NAMES, Boat, Card, Move, Sea
'''),
('''    """What this boat of mine would do to each enemy I can see, and which of theirs lie in the torpedo's way."""
    power, aims = sea.power(boat), {}
    quiet = sea.sides[me].unanswerable or boat.has("drone") and sea.standing(me, "air cover")
    for other in sea.boats.values():
        if other.side == me or not sea.seen(other):
            continue
        n = sea.reach(boat, other.depth, power)
        aims[other.id] = {"damage": n, "sinks": n >= other.left, "loss": power - n,
                          "guards": [] if quiet else [b.id for b in in_the_way(sea, boat, other)]}
    return aims


def _shot(''','''    """What this boat of mine would do to each enemy I can see, and what each of theirs in the torpedo's way would take
    and give back if it steps in: None for a dark shape, which may be anything."""
    power, aims = sea.power(boat), {}
    for other in sea.boats.values():
        if other.side == me or not sea.seen(other):
            continue
        n, near = sea.reach(boat, other.depth, power), in_the_way(sea, boat, other)
        guards: dict[str, Any] = {b.id: None for b in near}
        if any(b.known for b in near):
            fired = sea.copy()  # firing may do something of its own before anybody answers
            C.do(fired, Move("fire", boat.id, (other.id,)))
            guards.update(_answers(fired, [b.id for b in near if b.known]))
        aims[other.id] = {"damage": n, "sinks": n >= other.left, "loss": power - n, "guards": guards}
    return aims


def _answers(sea: Sea, ids: list[str]) -> dict[str, Any]:
    """What each of these boats would take of the torpedo under way as its guard, and what its own does to the shooter."""
    if sea.shot is None:
        return {}
    shooter = sea.boats[sea.shot.shooter]
    guards = {}
    for b in (sea.boats[i] for i in ids if i in sea.boats):
        takes, back = sea.shot_reach(b.depth), sea.reach(b, shooter.depth)
        guards[b.id] = {"takes": takes, "sinks": takes >= b.left, "back": back, "sinks_it": back >= shooter.left}
    return guards


def _shot('''),
('''    guards = {}
    if shooter.side != me:
        for b in sea.guards():
            takes, back = sea.shot_reach(b.depth), sea.reach(b, shooter.depth)
            guards[b.id] = {"takes": takes, "sinks": takes >= b.left, "back": back, "sinks_it": back >= shooter.left}
''','''    guards = _answers(sea, [b.id for b in sea.guards()]) if shooter.side != me else {}
'''),
('''"shots": s.shots, "unguarded": s.unanswerable}''','''"shots": s.shots, "unguarded": s.unanswerable}'''),
('''                                 "flagship": b.is_flag}
''','''                                 "flagship": b.is_flag}
        if known and "visitor" in b.card.on:
            shown["finds_visitors"] = True
'''),
])
