exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
sub('src/table/games/depths.py', [
('''    power, aims = sea.power(boat), {}
    for other''','''    power, aims = sea.power(boat), {}
    if sea.active != me or sea.shot is not None or not boat.loaded or boat.fresh and not boat.has("quick"):
        return aims
    for other'''),
('''        guards: dict[str, Any] = {b.id: None for b in near}
        if any(b.known for b in near):
''','''        guards: dict[str, Any] = {b.id: None for b in near if not b.known}
        if len(guards) < len(near):
'''),
])
sub('src/ai/depths/port.py', [
('''        if in_the_way(sea, boat, other) if own else sea.in_the_way(boat, other):
            said += UNLESS
''','''        if in_the_way(sea, boat, other) if own else sea.in_the_way(boat, other) and not (move.dark and sea.sides[viewer].sonar < sea.price(boat)):
            said += UNLESS
'''),
])
