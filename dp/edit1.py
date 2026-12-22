import re,io
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1, (path, s.count(a), a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('src/engine/depths_core.py', [
('''    worth: float = 0.0
    art: str = ""
    fleet: str = ""

    def __post_init__(self) -> None:
        faults.spare(self, self.name, aura=0)
''','''    worth: float = 0.0
    art: str = ""
    idle: Optional[Callable[["Sea", int], str]] = None  # why playing it now would do nothing at all, or ""

    def __post_init__(self) -> None:
        faults.spare(self, self.name, aura=0, idle="")
'''),
('''    def guards(self) -> list[Boat]:
        """The boats that lie in the way of the shot under way and hold a torpedo, whether they can see it or not."""
        shot = self.shot
        shooter, target = self.boats[shot.shooter], self.boats[shot.target]
        side = self.sides[shooter.side]
        if side.unanswerable or ("drone" in shooter.card.keys and self.standing(shooter.side, "air cover")):
            return []
''','''    def guards(self) -> list[Boat]:
        """The boats that lie in the way of the shot under way and hold a torpedo, whether they can see it or not."""
        return self.in_the_way(self.boats[self.shot.shooter], self.boats[self.shot.target])

    def unanswered(self, shooter: Boat) -> bool:
        """Whether nobody may guard against this boat's shots now."""
        side = self.sides[shooter.side]
        return side.unanswerable or ("drone" in shooter.card.keys and self.standing(shooter.side, "air cover") > 0)

    def in_the_way(self, shooter: Boat, target: Boat) -> list[Boat]:
        """The boats that could guard ``target`` against ``shooter``."""
        if self.unanswered(shooter):
            return []
'''),
('''        if aim == "own empty boat":
            return [(b.id,) for b in mine if not b.loaded]
        if aim == "own damaged boat":
            return [(b.id,) for b in mine if b.damage]
''','''        if aim == "own empty boat":
            return [(b.id,) for b in mine if not b.loaded]
        if aim == "own boat below or empty":
            return [(b.id,) for b in mine if not b.is_flag and (not b.loaded or b.depth > SURFACE and self.has_room(side, SURFACE))]
'''),
('''        if aim == "depth":
            return [(d,) for d in DEPTHS]
''','''        if aim == "depth":
            return [(d,) for d in DEPTHS]
        if aim == "enemy depth":
            return [(d,) for d in DEPTHS if any(b.depth == d for b in theirs)]
'''),
('''        self._each("end", self.active)
        if self.winner is None:
''','''        self._each("end", self.active)
        side = self.sides[self.active]
        side.shots, side.unanswerable = 0, False
        if self.winner is None:
'''),
('''        side = self.sides[me]
        side.shots, side.unanswerable = 0, False
        self.flares''','''        self.flares'''),
('''        if card.torpedoes > side.torpedoes or card.sonar > side.sonar:
            continue
''','''        if card.torpedoes > side.torpedoes or card.sonar > side.sonar or card.idle is not None and card.idle(sea, me):
            continue
'''),
])
sub('src/cards/depths/fleets/cards.py', [
('''DIESEL_WHISPER = _boat''','''DIESEL_WHISPER = _boat'''),
('''SATURATION_STRIKE = _order("Saturation Strike", 0, 1, "This turn nobody can guard against your shots.", _no_guards,
                           art="torpedo_spread")
WOLFPACK_DOCTRINE = _standing("Wolfpack Doctrine", 4, 0, "All your boats have Pack.", keys="all pack",
                              art="pack_mind_officer", worth=2.0)
''','''SATURATION_STRIKE = _order("Saturation Strike", 0, 1, "This turn nobody can guard against your shots.", _no_guards,
                           art="torpedo_spread",
                           idle=lambda sea, me: "Nobody can guard this turn as it is" if sea.sides[me].unanswerable else "")
WOLFPACK_DOCTRINE = _standing("Wolfpack Doctrine", 4, 0, "All your boats have +1 power for each shot your side has already fired this "
                              "turn, on top of Pack.", keys="all pack", art="pack_mind_officer", worth=2.0)
'''),
('''WHISPER_BELOW = _order("Whisper Below", 0, 2, "All your boats go dark.", _whisper, art="whisper_below")
''','''WHISPER_BELOW = _order("Whisper Below", 0, 2, "All your boats go dark.", _whisper, art="whisper_below",
                       idle=lambda sea, me: "" if any(b.found for b in sea.of(me)) else "They have found none of your boats")
'''),
('''                           lambda sea, me: sea.draw(me, _dark(sea, me)), art="operational_brief")
''','''                           lambda sea, me: sea.draw(me, _dark(sea, me)), art="operational_brief",
                           idle=lambda sea, me: "" if _dark(sea, me) else "None of your boats is dark")
'''),
('''DRONE_SWARM = _order("Drone Swarm", 3, 0, "Launch {n} Drones.", lambda sea, me, n: _drones(sea, me, n), n=3,
                     art="skipjack_drone")
''','''DRONE_SWARM = _order("Drone Swarm", 3, 0, "Launch {n} Drones.", lambda sea, me, n: _drones(sea, me, n), n=3,
                     art="skipjack_drone",
                     idle=lambda sea, me: "" if sea.has_room(me, SURFACE) else "There is no room at the Surface")
'''),
('''AIR_COVER = _standing("Air Cover", 3, 0, "Nobody can guard against your Drones.", keys="air cover", art="hangar_tech",
                      worth=2.0)
''','''AIR_COVER = _standing("Air Cover", 3, 0, "Nobody can guard against your Drones.", keys="air cover", art="hangar_tech",
                      worth=2.0, idle=lambda sea, me: "It is in force already" if sea.standing(me, "air cover") else "")
'''),
('''DIVE_ORDER = _order("Dive Order", 0, 2, "All your boats dive a depth.", _all_dive, art="dive_order")
''','''DIVE_ORDER = _order("Dive Order", 0, 2, "All your boats dive a depth.", _all_dive, art="dive_order",
                    idle=lambda sea, me: "" if any(_can_dive(sea, b) for b in sea.of(me)) else "None of your boats can dive")
'''),
('''def _all_dive(sea, me):
    for boat in sorted(sea.of(me), key=lambda b: -b.depth):
        if boat.id in sea.boats and boat.card.kind == BOAT and boat.depth < boat.card.floor and sea.has_room(me, boat.depth + 1):
''','''def _can_dive(sea, boat):
    return boat.card.kind == BOAT and boat.depth < boat.card.floor and sea.has_room(boat.side, boat.depth + 1)


def _all_dive(sea, me):
    for boat in sorted(sea.of(me), key=lambda b: -b.depth):
        if boat.id in sea.boats and _can_dive(sea, boat):
'''),
('''n=3, art="pressure_wave", aim="depth")''','''n=3, art="pressure_wave", aim="enemy depth")''') if False else ('''                        n=3, art="pressure_wave", aim="depth")''','''                        n=3, art="pressure_wave", aim="enemy depth")'''),
('''                        art="final_surge", aim="own boat")''','''                        art="final_surge", aim="own boat below or empty")'''),
])
sub('src/cards/depths/fleets/decks.py', [
('(C.DAWN_SORTIE, 1),','(C.DAWN_SORTIE, 2),'),('(C.AIR_COVER, 2)','(C.AIR_COVER, 1)'),
])
