import sys; sys.path.insert(0,'~/wt/evening-frame')
from tests.table import lesson_play
from src.table.match import Match
said, act, bad = [], Match.act, []
def watched(match, move, *more):
    om = {m.id: m for m in match.legal() if not m.disabled_reason}
    if om[move].kind == 'end_turn':
        b = match.board()
        if any(m.kind=='play' and m.placement=='lane2' and b['cards'][m.source]['kind']=='monster' for m in om.values()) and 'Save wood for tonight' not in said[-1]: bad.append(1)
    return act(match, move, *more)
Match.act = watched
def good(seed, level):
    said.clear(); bad.clear()
    try: r = lesson_play.play('minecraft', level, seed, said.append)
    except Exception as e: return False
    later = sum('Do anything else you like' in s for s in said)
    return r is None and not bad and any('end this one' in s for s in said) and later == 0
if __name__ == '__main__':
    seeds, times = [int(x) for x in sys.argv[2:]], int(sys.argv[1])
    for s in seeds:
        n = 0
        for level in ('regular','hard')*times:
            if not good(s, level): break
            n += 1
        if n == 2*times or times > 1: print(s, n, 'of', 2*times, flush=True)
