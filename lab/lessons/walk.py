"""walk.py <game> <seed> [level] [deck foe] -- "pattern" ...    Plays a match on the real rules: at each of my decisions the first pattern (kind[/card[/target]]) of the list that fits is taken off it and played;
with none left it prints what can be done and stops. `=text` in place of a pattern: the move whose label holds the text."""
import sys, time, os
sys.path.insert(0, os.getcwd())
from src.table.match import Match
from src.table.game import Setup, table_game
a = sys.argv[1:]; i = a.index('--') if '--' in a else len(a); head, todo = a[:i], a[i+1:]
game, seed = head[0], int(head[1]); level = head[2] if len(head) > 2 else 'regular'
r = table_game(game); you, foe = (head[3], head[4]) if len(head) > 4 else r.first_match()
mine, theirs = r.seat_for(you), r.seat_for(foe)
at = mine if mine is not None else 1 - theirs if theirs is not None else seed % 2
m = Match('x', Setup(game, (you, foe) if at == 0 else (foe, you), at, level, seed))
def name(b, i): return b['cards'].get(i, {}).get('name', i) if i else i
said = 0
def tell():
    global said
    for s in m.steps[said:]:
        print(f"  {s.n:3} {s.by or '-':4} {s.kind:12} {s.label}" + (f"   [{name(s.board, s.source)} -> {[name(s.board, t) for t in s.targets]} @{s.placement}]" if s.by else ''))
    said = len(m.steps)
def fits(p, mv, b):
    if p.startswith('='): return p[1:].lower() in mv.label.lower()
    k, *rest = p.split('/')
    return (not k or mv.kind == k) and (not rest or not rest[0] or (name(b, mv.source) or '') == rest[0]) and (len(rest) < 2 or any(name(b, t) == rest[1] for t in mv.targets) or mv.placement == rest[1])
while True:
    while m.bot_to_move: m.foe_step()
    tell()
    if m.ended: print('OVER', m.ended); break
    mv = [x for x in m.legal() if not x.disabled_reason]; b = m.board()
    if not todo:
        print('ASK', m.ask(), 'turn', b.get('turn')); print(r.tell(b)[:3500] if '-q' not in head else '')
        for x in m.legal(): print('   ', 'NO ' if x.disabled_reason else '   ', x.kind, '|', name(b, x.source), '->', [name(b, t) for t in x.targets], '@', x.placement, 'x', x.x, '|', x.label, '|', x.disabled_reason or '')
        break
    p = todo.pop(0); hit = [x for x in mv if fits(p, x, b)]
    if not hit: print('NOTHING FITS', p); todo = []; continue
    why = m.act(hit[0].id); 
    if why: print('REFUSED', hit[0].label, why)
