import re
R='~/wt/mtg/src/cards/'
def sub(f, pairs, imp=True):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('lorwyn_eclipsed.py',[('''def _on_battlefield(state: GameState, oid: str, card_type=None) -> bool:
    obj = state.objects.get(oid)
    return bool(obj and obj.zone == ZoneType.BATTLEFIELD
                and (card_type is None or card_type in obj.characteristics.types))
''','''def _on_battlefield(state: GameState, oid: str, card_type=None) -> bool:
    obj = state.objects.get(oid)
    return bool(obj and obj.zone == ZoneType.BATTLEFIELD
                and (card_type is None or card_type in get_types(obj, state)))
'''),('''            target.id == obj.id or CardType.CREATURE in target.characteristics.types)

    return [
        make_granted_ward(obj, mine''','''            target.id == obj.id or is_creature(target, st))

    return [
        make_granted_ward(obj, mine''')])
sub('edge_of_eternities.py',[('''            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': power},
                    source=obj.id
''','''            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                is_creature(o, state)):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': power},
                    source=obj.id
''')])
sub('murders_karlov_manor.py',[('''        if (obj.zone == ZoneType.BATTLEFIELD
                and CardType.CREATURE in obj.characteristics.types):
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': oid},
                source=spell_id,''','''        if obj.zone == ZoneType.BATTLEFIELD and is_creature(obj, state):
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': oid},
                source=spell_id,''')])
sub('avatar_tla.py',[('''                    if creatures_only and CardType.CREATURE not in obj.characteristics.types:''','''                    if creatures_only and not is_creature(obj, state):''')])
sub('final_fantasy.py',[('''        types = obj.characteristics.types
        if CardType.CREATURE in types or CardType.ARTIFACT in types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj.id},
            ))
    return events


ULTIMA =''','''        types = get_types(obj, state)
        if CardType.CREATURE in types or CardType.ARTIFACT in types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj.id},
            ))
    return events


ULTIMA =''')])
sub('bloomburrow.py',[('''        if CardType.CREATURE not in target.characteristics.types:
            return False
        return sum(1 for o in st.objects.values() if o.zone''','''        if not is_creature(target, st):
            return False
        return sum(1 for o in st.objects.values() if o.zone''')])
