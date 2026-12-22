p='~/wt/mtg/src/engine/mana.py'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
r('''    abilities: tuple[AutoPayAbility, ...]
    is_snow: bool = False
    is_land: bool = True

    @property
''','''    abilities: tuple[AutoPayAbility, ...]
    is_snow: bool = False
    is_land: bool = True
    # What a tap for mana makes besides: (the permanent whose trigger adds it, the colour).
    added: tuple[tuple[str, ManaType], ...] = ()

    @property
    def most(self) -> int:
        """The most mana one tap makes for any cost."""
        return max((len(option) for option in self.options), default=0) + len(self.added)

    @property
''')
r('''    source: LandManaSource
    ability: AutoPayAbility
    colour: Optional[ManaType]
''','''    source: LandManaSource
    ability: AutoPayAbility
    colour: Optional[ManaType]
    added_by: Optional[str] = None  # the permanent whose trigger adds it to the pool
''')
r('''        sources: list[LandManaSource] = []
        battlefield = self.state.zones.get('battlefield')
''','''        from .queries import is_creature

        sources: list[LandManaSource] = []
        battlefield = self.state.zones.get('battlefield')
        added = tuple(self._added_for_creatures(player_id))
''')
r('''                    is_land=CardType.LAND in obj.characteristics.types,
                ))
        return sorted(sources, key=lambda source: not source.is_land)
''','''                    is_land=CardType.LAND in obj.characteristics.types,
                    added=added if added and is_creature(obj, self.state) else (),
                ))
        return sorted(sources, key=lambda source: not source.is_land)

    def _added_for_creatures(self, player_id: str):
        """What the player's permanents add when a creature is tapped for mana
        (Badgermole Cub): (the permanent, the colour)."""
        battlefield = self.state.zones.get('battlefield')
        for obj_id in battlefield.objects if battlefield else []:
            obj = self.state.objects.get(obj_id)
            if (obj is None or obj.controller != player_id or obj.card_def is None
                    or 'tap a creature for mana' not in (obj.card_def.text or '')):
                continue
            for ability in text_abilities(obj, self.state):
                for symbol in _ADDED_FOR_CREATURES_RE.findall(ability.text):
                    yield obj_id, ManaType(symbol)
''')
r('''                available[colour] += max(option.count(colour) for option in source.options)
''','''                available[colour] += max(option.count(colour) for option in source.options)
            for _, colour in source.added:
                available[colour] += 1
''')
r('''        """The units ``source`` gives the planner tapped for ``ability``: those
        of ``option``, or one unit of any of the ability's colours."""
        if option is None:
            return [_Made(source, ability, None)]
        return [_Made(source, ability, colour) for colour in option]
''','''        """The units ``source`` gives the planner tapped for ``ability``: those
        of ``option``, or one unit of any of the ability's colours, then what
        other permanents add to the tap."""
        added = [_Made(source, ability, colour, added_by) for added_by, colour in source.added]
        if option is None:
            return [_Made(source, ability, None)] + added
        return [_Made(source, ability, colour) for colour in option] + added
''')
r('''                if filled is None:
                    continue
                used = {id(unit) for unit in filled if isinstance(unit, _Made)}
                tapped = [s for s in ordered if any(id(unit) in used for unit in made[id(s)])]
''','''                if filled is None:
                    continue

                def taps() -> list[LandManaSource]:
                    used = {id(unit) for unit in filled}
                    return [s for s in ordered if any(id(unit) in used for unit in made[id(s)])]

                # A source of several units may have made an earlier one needless.
                for s in taps() if any(len(units_made) > 1 for units_made in made.values()) else ():
                    without = [u for u in units if not (isinstance(u[2], _Made) and u[2].source is s)]
                    fewer = self._fill_slots(without, slots + extra)
                    if fewer is not None:
                        units, filled = without, fewer
                used = {id(unit) for unit in filled}
                tapped = taps()
''')
r('''                    spent=[unit for unit in filled if isinstance(unit, ManaUnit)],
                    tapped=tapped,
                    left_over=[unit for s in tapped for unit in made[id(s)] if id(unit) not in used],
''','''                    spent=[unit for unit in filled if isinstance(unit, ManaUnit)],
                    added=[unit for unit in filled if isinstance(unit, _Made) and unit.added_by],
                    tapped=tapped,
                    left_over=[unit for s in tapped for unit in made[id(s)]
                               if id(unit) not in used and not unit.added_by],
''')
r('''    """How a cost is paid: the floating units spent, the sources tapped, the
    mana those taps make beyond the cost (it goes to the pool), and what each
    tapped source costs besides {T}."""
    spent: list[ManaUnit]
''','''    """How a cost is paid: the floating units spent, those another permanent
    adds to the pool as the sources are tapped, the sources tapped, the mana
    those taps make beyond the cost (it goes to the pool), and what each
    tapped source costs besides {T}."""
    spent: list[ManaUnit]
    added: list[_Made]
''')
r('''        self._tap_and_pay_life(player_id, plan)
        for unit in plan.left_over:
''','''        self._tap_and_pay_life(player_id, plan)
        for unit in plan.added:
            there = next((u for u in pool.mana if u.source_id == unit.added_by and u.color == unit.colour), None)
            if there is not None:
                pool.mana.remove(there)
        for unit in plan.left_over:
''')
r('''@dataclass
class LandManaSource:
''','''# "Whenever you tap a creature for mana, add an additional {G}."
_ADDED_FOR_CREATURES_RE = re.compile(r'[Ww]henever you tap a creature for mana, add an additional \\{([WUBRGC])\\}')


@dataclass
class LandManaSource:
''')
open(p,'w').write(s)
p='~/wt/mtg/src/table/games/_mtg_board.py'
s=open(p).read()
r("sum(max((len(o) for o in s.options), default=0) for s in sources)","sum(s.most for s in sources)")
open(p,'w').write(s)
