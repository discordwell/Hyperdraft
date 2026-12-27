import sys; sys.path.insert(0,'~/wt/wiki-frame')
from collections import Counter
from src.ai.draft.run import Drafting, Run
from src.engine.draft_run import SEATS
from src.ai.draft.drafter import *
import inspect, src.ai.draft.run as m
print(inspect.getsource(m.Drafting.around)); print([n for n in dir(m.Drafting) if not n.startswith('__')])
