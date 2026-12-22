p='src/ai/mtg/combat.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''    leaves: bool = False        # no creature of its controller's by the next turn (warped, or a land for this turn only)
''','''    leaves: bool = False        # no creature of its controller's by the next turn (warped, or a land for this turn only)
    gift: float = 0.0           # what attacking with it brings beside the fight, in the score's currency (``worth.gift``)
''')
r('''                self.ping, self.stops_gain, self.later, self.leaves)
''','''                self.ping, self.stops_gain, self.later, self.leaves, self.gift)
''')
r('''                leaves=oid in animated or is_warp_pending(obj),
            ))
''','''                leaves=oid in animated or is_warp_pending(obj),
                gift=0.0 if declared or obj.controller != attacking_seat else worth.gift(obj, state),
            ))
''')
r('''    unblocked = [resolve(snapshot, attacks, ()) for attacks in assignments]
''','''    gifts = [sum(snapshot.by_id[a].gift for a, _ in attacks) for attacks in assignments]
    unblocked = [resolve(snapshot, attacks, ()) for attacks in assignments]
''')
r('''    ceiling = [min(score(outcome, snapshot.attacker),
                   score(solver.plan(attacks, stop=_ANY, value_only=True, ranked=True).outcome, snapshot.attacker))
               for attacks, outcome in zip(assignments, unblocked)]
''','''    ceiling = [min(score(outcome, snapshot.attacker),
                   score(solver.plan(attacks, stop=_ANY, value_only=True, ranked=True).outcome, snapshot.attacker)) + extra
               for attacks, outcome, extra in zip(assignments, unblocked, gifts)]
''')
r('''        size = len(attacks)
        cannot = None
''','''        size, extra = len(attacks), gifts[index]
        cannot = None
''')
r('''            def cannot(value: float, alpha: float = best[0], strict: bool = loses_ties) -> bool:
                return _below(value, alpha) or (strict and _close(value, alpha))

            if cannot(ceiling[index]):
''','''            def cannot(value: float, alpha: float = best[0] - extra, strict: bool = loses_ties) -> bool:
                return _below(value, alpha) or (strict and _close(value, alpha))

            if cannot(ceiling[index] - extra):
''')
r('''                value, crack = found[0], found[1:]
        if best is None:
            stay = value
''','''                value, crack = found[0], found[1:]
        value += extra
        if best is None:
            stay = value
''')
r('''    value: float                # the attack's score for the attacker, less the crack-back's loss
''','''    value: float                # the attack's score for the attacker and its gifts, less the crack-back's loss
''')
r('''picks the crack-back that scores best for it; the attack's value is its score
less what the crack-back loses it, and no further turn is looked at.''','''picks the crack-back that scores best for it; the attack's value is its score,
and what attacking brings beside the fight (``Unit.gift``), less what the
crack-back loses it, and no further turn is looked at.''')
open(p,'w').write(s)
p='src/ai/mtg/worth.py'; s=open(p).read()
r('''def printed_body(obj: Any) -> float:
''','''ATTACKS_FOR = {"Restless Anchorage": 0.8, "Restless Cottage": 0.8, "Sentinel of the Nameless City": 0.8}   # a token
LOOT = 0.8


def gift(obj: Any, state: Any) -> float:
    """What attacking with this creature brings its controller beside the fight: a token, a card seen, cards milled."""
    if obj.name == "Gran-Gran":
        engines = sum(1 for o in state.zones["battlefield"].objects
                      if state.objects[o].name == "Monument to Endurance" and state.objects[o].controller == obj.controller)
        return LOOT + UNSEEN * engines
    if obj.name == "Restless Reef":
        foe = next(p for p in state.players if p != obj.controller)
        left = len(state.zones[f"library_{foe}"].objects)
        return running_out(max(0, left - 4)) - running_out(left)
    return ATTACKS_FOR.get(obj.name, 0.0)


def running_out(left: int) -> float:
    """What it costs a player to have this few cards in the library."""
    return 1.5 * max(0, 5 - left) + (12.0 if left == 0 else 0.0)


def printed_body(obj: Any) -> float:
''')
r('''        worth[pid] -= 1.5 * max(0, 5 - left) + (12.0 if left == 0 else 0.0)
''','''        worth[pid] -= running_out(left)
''')
open(p,'w').write(s)
