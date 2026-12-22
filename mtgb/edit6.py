p='src/engine/queries.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''    live = live_queries(state, obj.id)
    if not live:
        return live
    probe = Event(type=_QUERY_EVENT_TYPES[query_type], payload={'object_id': obj.id})
    return [i for i in live if _accepts(i, probe, state)]
''','''    return kept(state, (query_type, obj.id), _answering, query_type, obj, state)


def _answering(query_type: str, obj: GameObject, state: GameState) -> list[Interceptor]:
    live = live_queries(state, obj.id)
    if not live:
        return live
    probe = Event(type=_QUERY_EVENT_TYPES[query_type], payload={'object_id': obj.id})
    return [i for i in live if _accepts(i, probe, state)]
''')
r('from .steady import answers\n','from .steady import answers, kept\n')
open(p,'w').write(s)
p='src/engine/priority.py'; s=open(p).read()
r('''            battlefield = self.state.zones.get('battlefield')
            if battlefield:
                for obj_id in list(battlefield.objects):
                    obj = self.state.objects.get(obj_id)
                    if not obj:
                        continue

                    if not is_creature(obj, self.state):
''','''            battlefield = self.state.zones.get('battlefield')
            if battlefield and self._a_creature_dies():
                for obj_id in list(battlefield.objects):
                    obj = self.state.objects.get(obj_id)
                    if not obj:
                        continue

                    if not is_creature(obj, self.state):
''')
r('''    async def _put_triggers_on_stack(self) -> None:
''','''    def _a_creature_dies(self) -> bool:
        """Whether the check of the creatures below would find anything: one reading of a position nobody changes."""
        state = self.state
        with steady(state):
            for obj_id in state.zones['battlefield'].objects:
                obj = state.objects.get(obj_id)
                if obj and is_creature(obj, state):
                    toughness = get_toughness(obj, state)
                    if toughness <= 0 or obj.state.damage >= toughness:
                        return True
        return False

    async def _put_triggers_on_stack(self) -> None:
''')
open(p,'w').write(s)
