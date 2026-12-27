import re,sys
p='src/engine/clankers_core.py'; t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a); t=t.replace(a,b)
sub('''    note(s, "hit", robot=r.id, amount=came, left=n)
''','''    note(s, "hit", robot=r.id, amount=came, left=n, by=by[1].id if by else None)
''')
sub('''def fight(s: State) -> None:
    a, d = s.active, 1 - s.active
''','''def _set_out(s: State) -> None:
    """The robots sent are on their way: what their attack sets off, and what falls off them or breaks before they are there."""
    a, d = s.active, 1 - s.active
''')
sub('''    s.sent = [x for x in s.sent if has(s, x)]
    if s.phase == "over":
        return
    if not s.sent:
        s.fought = True
        return
    if any(can_block(s, d, b, find(s, x)[1]) for x in s.sent for b in s.seats[d].floor):
''','''    s.sent = [x for x in s.sent if has(s, x)]


def fight(s: State) -> None:
    d = 1 - s.active
    _set_out(s)
    if s.phase == "over":
        return
    if not s.sent:
        s.fought = True
        return
    if any(can_block(s, d, b, find(s, x)[1]) for x in s.sent for b in s.seats[d].floor):
''')
a=t.index('def struck_back('); b=t.index('def hold(s: State)')
t=t[:a]+'''def hits_for(s: State) -> dict[str, int]:
    """How hard each robot in the attack under way hits when the pairs meet, with the blocks as they stand now. Who breaks on
    the way is not in it."""
    c = clone(s)
    if c.phase == "main":
        _set_out(c)
    _brace(c)
    a, d = c.active, 1 - c.active
    return {x: power(c, i, find(c, x)[1]) for i, xs in ((a, c.sent), (d, c.blocks.values())) for x in xs}


def turn_ended(s: State) -> State:
    """A copy in which the side whose turn it is does nothing more: its cards have done what they do at the end of it."""
    c = clone(s)
    if c.phase != "over":
        c.asks = []
        fire(c, c.active, "end")
        settle(c)
    return c


def blow_back(s: State) -> State:
    """A copy in which every robot that stands on the other side now has attacked in its next turn, and what is ready here then
    stood in the way, the most body before the hardest hit. An attack under way is fought out first, as ``forecast`` does."""
    c = forecast(s) if s.sent else clone(s)
    i, d = c.active, 1 - c.active
    if c.phase == "over":
        return c
    c.asks, c.sent, c.blocks, c.fought, c.phase, c.active, c.log = [], [], {}, False, "main", d, None
    for _, r in robots(c):
        r.turn = 0
    for r in c.seats[d].floor:
        r.ready, r.fresh = not r.stuck, False
    c.sent = [r.id for r in c.seats[d].floor if why_no_attack(c, r) is None]
    if not c.sent:
        return c
    fight(c)
    if c.phase == "block":
        free = sorted((b for b in c.seats[i].floor), key=body, reverse=True)
        for r in sorted((find(c, x)[1] for x in c.sent), key=lambda r: power(c, d, r), reverse=True):
            b = next((b for b in free if can_block(c, i, b, r)), None)
            if b is not None:
                free.remove(b)
                c.blocks[r.id] = b.id
        hold(c)
    return c


def struck_back(s: State) -> int:
    """What ``blow_back`` leaves of the workshop of the seat whose turn it is."""
    return max(0, blow_back(s).seats[s.active].life)


def _brace(s: State) -> None:
    for b in list(s.blocks.values()):
        fire_on(s, 1 - s.active, find(s, b)[1], "blocks")


'''+t[b:]
sub('''    d = 1 - s.active
    for b in list(s.blocks.values()):
        fire_on(s, d, find(s, b)[1], "blocks")
    resolve_fight(s)
''','''    _brace(s)
    resolve_fight(s)
''')
open(p,'w').write(t)
