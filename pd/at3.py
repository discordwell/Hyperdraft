import sys
exec(open("/tmp/pd/at2.py").read().split("    a=g.ask; m=")[0])
from src.ai.draft.bot import answers, Mind, LEVELS
a=g.ask; print(a.window, a.kind, [(it.card.name, it.ctl, len(it.specs), len(it.tg)) for it in g.pending]); print([o and g.obj[o].card.name for o in answers(g,a)])
mind=Mind(g,a.seat,LEVELS["hard"],random.Random(1))
print([(v, m[1] and g.obj[m[1]].card.name) for v,m in mind.ranked([("pick",o) for o in answers(g,a)])][:5])
