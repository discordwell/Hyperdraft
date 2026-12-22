p='src/engine/turn.py'; s=open(p).read()
s=s.replace('from .types import GameState, Event, EventType, CardType\n','from .types import GameState, Event, EventType, CardType, ZoneType\n',1)
s=s.replace('''def check_legend_rule_sbas(state: GameState, pipeline=None) -> list[Event]:
''','''def tokens_cease(state: GameState) -> None:
    """A Magic token anywhere but on the battlefield ceases to exist (CR 704.5d). It keeps the zone it went to, for
    what triggered on that move, and is in no hand, library, graveyard or exile."""
    if state.game_mode != "mtg":
        return
    for zone in state.zones.values():
        if zone.type in (ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD, ZoneType.EXILE) and any(
                oid in state.objects and state.objects[oid].state.is_token for oid in zone.objects):
            zone.objects[:] = [oid for oid in zone.objects
                               if oid not in state.objects or not state.objects[oid].state.is_token]


def check_legend_rule_sbas(state: GameState, pipeline=None) -> list[Event]:
''',1)
open(p,'w').write(s)
p='src/engine/priority.py'; s=open(p).read()
s=s.replace('''                check_planeswalker_zero_loyalty_sbas,
                check_legend_rule_sbas,
            )
''','''                check_planeswalker_zero_loyalty_sbas,
                check_legend_rule_sbas,
                tokens_cease,
            )
            tokens_cease(self.state)
''',1); open(p,'w').write(s)
p='src/engine/game.py'; s=open(p).read()
s=s.replace('''            check_legend_rule_sbas,
        )
''','''            check_legend_rule_sbas,
            tokens_cease,
        )
        tokens_cease(self.state)
''',1); open(p,'w').write(s)
p='src/engine/pipeline/handlers/zone.py'; s=open(p).read()
s=s.replace('''    obj = state.objects[object_id]

    def _zone_key(''','''    obj = state.objects[object_id]
    if obj.state.is_token and state.game_mode == 'mtg' and obj.zone in (
            ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD, ZoneType.EXILE):
        return      # a token that has left the battlefield does not come back (CR 111.8)

    def _zone_key(''',1); open(p,'w').write(s)
