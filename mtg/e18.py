import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
p='~/wt/mtg/src/ai/mtg/worth.py'; s=open(p).read()
def hand(name,v):
    global s
    s,n=re.subn(r'"%s": Note\([\d.]+'%re.escape(name), '"%s": Note(%s'%(name,v), s); assert n==1,name
for n,v in {"No More Lies":4.2,"Three Steps Ahead":4.6,"Negate":3.6,"Disdainful Stroke":3.8,"It'll Quench Ya!":3.2,"Spell Snare":3.2,"Day of Judgment":6.0,"Ultima":6.2,"Deadly Cover-Up":6.2}.items(): hand(n,v)
s=s.replace('OF_BODY = 0.55','OF_BODY = 0.5').replace('"late": 1.1, "kill": 0.7}','"late": 1.1, "kill": 0.9}')
open(p,'w').write(s)
edit('src/ai/mtg/bot.py',
('''        self.plan: list[tuple[Any, Action]] = []
''','''        self.plan: list[tuple[Any, Action]] = []
        self.coming: tuple = ()     # creatures it means to play after this combat
'''),
('''        self.plan = [] if kind in ("attack", "block") else self.plan
        if kind == "attack":
''','''        if kind == "attack":
'''),
('''        best = self._search(world, eye)
        steps = list(best.line)
''','''        best = self._search(world, eye)
        steps = list(best.line)
        if game.turn_manager.phase == Phase.PRECOMBAT_MAIN:
            steps = self._before_combat(game, world, best)
            if not steps:
                return offered["pass"]
'''),
('''    def _search(self, world: Any, eye: W.Eye) -> _Node:
''','''    def _before_combat(self, game: Any, world: Any, best: _Node) -> list:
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

    def _search(self, world: Any, eye: W.Eye) -> _Node:
'''),
('''        snapshot = W.grown(combat.snapshot_of(game, self.seat), game.state, False)
        plan =''','''        snapshot = W.grown(combat.snapshot_of(game, self.seat), game.state, False)
        snapshot = replace(snapshot, units=snapshot.units + tuple(u for u in self.coming if u.id not in snapshot.by_id))
        plan ='''),
('''_PASS = Action("pass", "Pass", "pass")
''','''def _only_arrives(game: Any, a: Action) -> bool:
    """A permanent card whose arrival does nothing to anybody: no haste, nothing said about entering or about others."""
    obj = game.state.objects[a.source]
    if not obj.characteristics.types & {CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT} or a.targets:
        return False
    text = (obj.card_def.text or "").lower() if obj.card_def else ""
    return not re.search(r"\\bhaste\\b|\\benters\\b|creatures you control|beginning of combat|whenever you attack", text)


_PASS = Action("pass", "Pass", "pass")
'''),
('''from dataclasses import dataclass, field
''','''from dataclasses import dataclass, replace
'''),
('''from src.engine.turn import Step
''','''from src.engine.turn import Phase, Step
'''))
