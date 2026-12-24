"""The critic's match, taken to a move: python at.py <file> <n> shows the table and what pays."""
import json, sys
sys.path.insert(0, '.')
from src.table.game import Setup
from src.table.match import Match
def match(path, n):
    d = json.load(open(path)); s = d['setup']
    s['decks'] = tuple(s['decks'])
    return Match.replay('0' * 16, Setup(**s), d['log'][:n]), d['log']
if __name__ == '__main__':
    n = int(sys.argv[2]); m, log = match(sys.argv[1], n)
    st = m.game.state
    print('mover', m.mover, 'turn', st.turn_number, 'log next', log[n:n + 4], len(m.now.log) if hasattr(m.now, 'log') else '')
    from src.engine.queries import get_power, get_toughness, is_creature
    for oid in st.zones['battlefield'].objects:
        o = st.objects[oid]
        print(' ', oid, o.name, o.controller[-3:], 'T' if o.state.tapped else '-', is_creature(o, st) and (get_power(o, st), get_toughness(o, st)))
    for a in m.legal(m.mover): print('   ', a.id, '|', a.label, '|', a.disabled_reason)
