import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import Passer, lay
from src.ai.mtg.hand import sit, HandPort
import inspect, tests.table.mtg_table as T
print(inspect.signature(T.lay)); print(T.lay.__doc__)
g,me,o=lay({"hand":["Mightform Harmonizer","Forest"],"board":["Forest"]*6},{"creatures":["Badgermole Cub"]} if 0 else {},active="you",at="main1")
sit(g,me); h=HandPort(); d=h.decision(g)
for a in h.legal(g,d): print(a.kind,a.id,a.label,a.placement,a.modes,a.x,a.targets,a.disabled_reason)
