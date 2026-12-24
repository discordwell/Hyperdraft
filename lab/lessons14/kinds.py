"""kinds.py <game> [k]: the open moves after k steps of the lesson, one line each."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
m=L.sit(sys.argv[1],'regular'); b=m.board()
for x in m.legal(): print(x.kind,x.source,x.targets,x.placement,'|',x.label,'|',x.disabled_reason)
