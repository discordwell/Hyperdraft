p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''def _strongest(sea: Sea, boat: Boat, depths: set[int], to: int) -> int:
    """The most its torpedo does at depth ``to``, fired from one of these depths. It may be dark wherever it dives to."""''','''def _strongest(sea: Sea, boat: Boat, depths: set[int], to: int, dark: bool) -> int:
    """The most its torpedo does at depth ``to``, fired from one of these depths. It is dark wherever it dives to, or anywhere."""''')
r("boat.depth, boat.found = depth, found and depth <= at\n","boat.depth, boat.found = depth, found and depth <= at and not dark\n")
r('''        if order == 0 and not _may_fire(boat):
            continue
        hit = _strongest(sea, boat, depths, flag.depth) + leaders + ((drone - 1) if "drone" in card.keys else 0)
        if "Whisper Below" in hand and "ambush" in card.keys:
            hit += AMBUSH
''','''        if not _may_fire(boat):
            continue
        hit = _strongest(sea, boat, depths, flag.depth, "Whisper Below" in hand) + leaders + ((drone - 1) if "drone" in card.keys else 0)
''')
r('''        if times and _may_fire(boat):
            shots += [(hit, "pack" in card.keys)] * times
        elif _may_fire(boat):
            empty''','''        if times:
            shots += [(hit, "pack" in card.keys)] * times
        else:
            empty''')
r("CRUSH, FLAG_IDS, MINE, SURFACE, AMBUSH, RAID, Boat","CRUSH, FLAG_IDS, MINE, SURFACE, Boat")
open(p,'w').write(s)
