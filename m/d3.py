import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
def show(you, foe, *acts, **k):
    match = table(you, foe, **k)
    n=len(match.game.state.event_log)
    for a in acts: do(match, a)
    for e in match.game.state.event_log[n:]:
        print('  ', e.type.name, {k:(v.name if hasattr(v,'name') else v) for k,v in e.payload.items() if not callable(v)}, 'src', e.source)
show({"board": ["Mountain"]*4, "hand":["Shock"]}, {"board": ["Badgermole Cub"]}, "Cast Shock on their Badg")
print()
show({"board": ["Island"]*7, "hand":["Stormchaser's Talent"]}, {"board": ["Badgermole Cub"]}, "Cast Storm")
print()
show({"board": ["Plains","Island","Mountain"]*4, "hand":["Jeskai Revelation"]}, {"board": ["Badgermole Cub"]}, "Cast Jeskai Revelation on their Badgermole Cub and them")
