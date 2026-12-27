import sys; sys.path.insert(0,'.')
from dataclasses import replace
import src.ai.finance.mind as M, tests.finance.test_regular as T, inspect
from src.ai.finance.search import Level
src = inspect.getsource(T.test_regular_goes_on_with_its_turn_where_its_first_look_ended).split('    for f in')[0] + '    return vulture, quick\n'
ns = dict(vars(T)); exec(src, ns); fs = ns['test_regular_goes_on_with_its_turn_where_its_first_look_ended']()
new = M.LEVELS['regular']
for n, lv in (('new', new), ('mood 0', replace(new, mood=0.)), ('one look', replace(new, looks=1)), ('as served', Level(width=2, nodes=60))):
    M.LEVELS['regular'] = lv; print(n, [sum(T._turn(f, s)[0].winner == 0 for s in range(24)) for f in fs])
