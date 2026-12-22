import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/bot.py',
('''            shape, step = self.plan.pop(0)
            if shape == _shape(game, self.seat) and step.id in offered:
''','''            shape, step = self.plan.pop(0)
            if shape in (None, _shape(game, self.seat)) and step.id in offered:
'''),
('''        if game.turn_manager.phase == Phase.PRECOMBAT_MAIN:
            steps = self._before_combat(game, world, best)
            if not steps:
                return offered["pass"]
        first = next((i for i in best.drew if steps[i][1].id in offered), None)
        if first:   # what a draw turns up may change the rest
            steps = [steps[first]]
        self.plan = [*steps[1:], *([] if first else [(_shape(best.world, self.seat), _PASS)])]
        return offered.get(steps[0][1].id, offered["pass"])
''','''        self.plan = [*steps[1:], (_shape(best.world, self.seat), _PASS)]
        first = next((i for i in best.drew if steps[i][1].id in offered), None)
        if first:   # what a draw turns up may change the rest
            steps, self.plan = [steps[first]], []
        if game.turn_manager.phase == Phase.PRECOMBAT_MAIN:
            now = [s for s in steps if not self._waits(game, world, best, s[1])]
            if not now:
                self.plan = []
                return offered["pass"]
            if len(now) < len(steps):
                steps, self.plan = now, [(None, _PASS)] if len(now) == 1 else []
        return offered.get(steps[0][1].id, offered["pass"])
'''),
('''    def _before_combat(self, game: Any, world: Any, best: _Node) -> list:
        """The steps of the line that belong before the attack: when there is one to make, a permanent that does nothing
        in it waits for the second main phase, where it gives nothing away."""
        self.coming = ()
        steps = list(best.line)
        fresh = [oid for oid in best.world.state.zones["battlefield"].objects if oid not in world.state.objects
                 or world.state.objects[oid].zone != ZoneType.BATTLEFIELD]
        snapshot = W.grown(combat.snapshot_of(best.world, self.seat), best.world.state, True)
        attack = W._planned(snapshot, 400).attacks if snapshot.units else ()
        if not attack or any(oid in fresh for oid, _ in attack):
            return steps
        waits = [s for s in steps if s[1].kind == "cast" and _only_arrives(game, s[1])]
        self.coming = tuple(replace(u, can_attack=False, can_block=True) for u in snapshot.units
                            if u.id in {s[1].source for s in waits} and u.seat == self.seat)
        return [s for s in steps if s not in waits]
''','''    def _waits(self, game: Any, best: _Node, step: Action) -> bool:
        """Whether this step of the line gives nothing to the attack that is coming: such a permanent waits for the second
        main phase, where it gives nothing away. The attack counts on it as a blocker to come (``coming``)."""
        if step.kind != "cast" or not _only_arrives(game, step):
            return False
        snapshot = W.grown(combat.snapshot_of(best.world, self.seat), best.world.state, True)
        if not W._planned(snapshot, 400).attacks:
            return False
        self.coming += tuple(replace(u, can_attack=False, can_block=True) for u in snapshot.units if u.id == step.source)
        return True
'''),
('''        world, eye = self._world(game), W.Eye.of(game, self.seat)
        best = self._search(world, eye)
        steps = list(best.line)
''','''        self.coming = ()
        best = self._search(self._world(game), W.Eye.of(game, self.seat))
        steps = list(best.line)
'''),
('self._waits(game, world, best, s[1])','self._waits(game, best, s[1])'))
