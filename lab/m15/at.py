"""The critic's match, taken to a move: python at.py <file> <n> shows the table and what pays."""
import json, sys
sys.path.insert(0, '.')
from src.table.game import Setup
from src.table.match import Match, Stale
def match(path, n):
    d = json.load(open(path)); s = d['setup']
    s['decks'] = tuple(s['decks'])
    log = d['log'][:n]
    while True:     # a search with one kind to find asks nothing any more: its answer goes from the log
        try:
            return Match.replay('0' * 16, Setup(**s), log), d['log']
        except Stale as why:
            gone = str(why).split(' is not a move')[0]
            if not gone.startswith('choose:') or gone not in log: raise
            at = int(str(why).rsplit(' ', 2)[1])
            i = next(i for i in range(len(log)) if log[i] == gone and i >= at - 4)
            print('no question any more:', i, gone)
            del log[i]
if __name__ == '__main__':
    n = int(sys.argv[2]); m, log = match(sys.argv[1], n)
    st = m.game.state
    print('mover', m.mover, 'turn', st.turn_number, 'log next', log[n:n + 4], len(m.now.log) if hasattr(m.now, 'log') else '')
    from src.engine.queries import get_power, get_toughness, is_creature
    for oid in st.zones['battlefield'].objects:
        o = st.objects[oid]
        print(' ', oid, o.name, o.controller[-3:], 'T' if o.state.tapped else '-', is_creature(o, st) and (get_power(o, st), get_toughness(o, st)))
    for a in m.legal(m.mover): print('   ', a.id, '|', a.label, '|', a.disabled_reason)
