p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''def place(sea: Sea) -> tuple:
    """What tells one position of a turn from another."""
''','''def place(sea: Sea) -> int:
    """What tells one position of a turn from another. A search holds tens of thousands, so it is a number and not all of it."""
''')
r('''    return (tuple(sorted(_likeness(sea, i) for i in sea.boats)), tuple(''','''    return hash((tuple(sorted(_likeness(sea, i) for i in sea.boats)), tuple(''')
r("sea.light, sea.lit, sea.cold, me.unanswerable, sea.active, sea.winner)","sea.light, sea.lit, sea.cold, me.unanswerable, sea.active, sea.winner))")
s=s.replace("self.missing: dict[Any, tuple[int, int]]","self.missing: dict[int, tuple[int, int]]").replace("list[list[tuple[Any, Sea]]]","list[list[tuple[int, Sea]]]").replace("open_: dict[Any, Sea]","open_: dict[int, Sea]").replace("at: Any, made","at: int, made")
open(p,'w').write(s)
