p='src/engine/pokemon_core.py'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''    amount: Optional[Callable] = None  # (g, me, mon) -> the damage before Weakness; the printed damage without it
''','''    amount: Optional[Callable] = None  # (g, me, mon) -> the damage before Weakness; the printed damage without it
    most: Optional[Callable] = None  # the same, for one that a choice or a coin still decides: the most it may be
''')
rep('''        pool = tuple(pool)
        high = min(high, len(pool))
''','''        order: dict[str, int] = {}
        for c in (pool := tuple(pool)):
            order.setdefault(self.cards[c].name, len(order))
        pool = tuple(sorted(pool, key=lambda c: order[self.cards[c].name]))  # cards alike side by side
        high = min(high, len(pool))
''')
i=s.index('    if pick:\n        got += (pick,)'); j=s.index('    count = f"{prompt}')
s=s[:i]+'''    floor = 0
    if pick:
        got += (pick,)
        at = pool.index(pick)
        floor = len(g.names(pool[:at]))
        pool = pool[:at] + pool[at + 1:]
        if len(pool) - at < low - len(got):
            floor = 0
    if pick is None or len(got) >= high or not pool:
        then(g, seat, got, *data)
        return
    options = tuple(g.names(pool))
'''+s[j:]
rep('''    g.ask(seat, kind, count, options, _pick_more, got, pool, floor, low, high, kind, prompt, then, data, stop, where,
          more,''','''    g.ask(seat, kind, count, options, _pick_more, got, pool, low, high, kind, prompt, then, data, stop, where, more,''')
rep('''          stop=stop if len(got) >= low else None, where=where, floor=floor, **dict(more))''','''          stop=stop if len(got) >= low else None, where=where, floor=min(floor, len(options) - 1), **dict(more))''') if '''          stop=stop if len(got) >= low else None, where=where, floor=floor, **dict(more))''' in s else None
rep('''        _pick_more(self, seat, "", (), pool, 0, low, high,''','''        _pick_more(self, seat, "", (), pool, low, high,''')
rep('''def _pick_more(g: Game, seat: int, pick: Optional[str], got: tuple, pool: tuple, floor: int, low: int, high: int,
               kind: str, prompt: str,''','''def _pick_more(g: Game, seat: int, pick: Optional[str], got: tuple, pool: tuple, low: int, high: int, kind: str,
               prompt: str,''')
open(p,'w').write(s)
