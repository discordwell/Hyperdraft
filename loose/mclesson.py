import sys; sys.path.insert(0,'~/wt/evening-frame')
from tests.table import lesson_play
from src.table.match import Match
said, act = [], Match.act
def watched(match, move, *more):
    om = {m.id: m for m in match.legal() if not m.disabled_reason}
    if om[move].kind == 'end_turn':
        b = match.board(); laid = [m.label for m in om.values() if m.kind=='play' and m.placement=='lane2' and b['cards'][m.source]['kind']=='monster']
        if laid and 'Save wood for tonight' not in said[-1]: print('BAD', said[-3:], laid, [s.label for s in match.steps][-9:], 'wood', b['you'].get('wood'), b.get('clock'))
    return act(match, move, *more)
Match.act = watched
for lv in ('hard',)*int(sys.argv[1]):
    said.clear()
    try: got = lesson_play.play('minecraft', lv, None, said.append)
    except Exception as e: print('RAISED', type(e), str(e)[:300], said)
    if not any('end this one' in s for s in said): print('NEVER', said)
print('ok')
