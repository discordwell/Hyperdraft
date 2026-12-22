import sys, os, json
SNAP = os.environ.get('SNAP', 'new')
sys.path.insert(0, os.environ.get('TREE') or os.path.expanduser(f'~/lab/hs-sure-snap/{SNAP}'))
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone import win as W
from src.ai.hearthstone.port import redeal, hidden, move_id
CARDS, Move, END = C.CARDS, C.Move, C.END

def matches(*paths):
    for p in paths:
        for l in open(p): yield json.loads(l)

def turns(m):
    """Each turn of a match: (seat, turn, game at its start, its moves, game before the last move, game after)."""
    g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed'])
    start = did = None
    for mv in m['moves']:
        mv = Move(*mv)
        if g.phase == 'main' and start is None: start, did, t, seat = g.clone(), [], g.turn, g.active
        before = g.clone()
        g.do(mv)
        if start is not None:
            did.append(mv)
            if g.over or g.turn != t:
                yield seat, t, start, did, before, g.clone()
                start = None

def show(g, eyes=None):
    out = []
    for i, s in enumerate(g.sides):
        out.append(f"{'>' if g.active == i else ' '}{s.cls} life {s.life}+{s.armor} mana {s.mana} tended {s.tended!r} dim {s.dim} deck {len(s.deck)} tired {s.tired} played {s.played} taken {s.taken} melted {s.melted}"
                   + (f" weapon {s.weapon.key} {s.blade}" if s.weapon else '') + (' power used' if s.power_used else ''))
        out.append('   hand ' + ', '.join(f"{c.key}#{c.id}({g.cost(i, c)})" + ('*' if c.seen else '') for c in s.hand))
        out.append('   hearth ' + ', '.join(f"{'v' if x.down else ''}{x.card.key}#{x.card.id}(-{x.card.less})" for x in s.hearth))
        out.append('   board ' + ', '.join(f"{m.key}#{m.id} {g.attack_of(i, m)}/{m.hp} " + ' '.join(k for k, b in C.KEYWORDS.items() if m.kw & b) + (' sick' if m.sick else '') + (f' frozen{m.frozen}' if m.frozen else '') + (f' swung{m.swings}' if m.swings else '') for m in s.board))
    if g.ask: out.append(f"  asks {g.ask}")
    return '\n'.join(out)

def named(g, line):
    names = {}
    for s in g.sides:
        names[s.hero_id] = s.cls; names[s.power_id] = 'power'
        for c in [*s.hand, *s.deck, *(x.card for x in s.hearth)]: names[c.id] = c.key
        for m in s.board: names[m.id] = m.key
    return ' ; '.join(f"{m.kind} {names.get(m.src, m.src or '')}" + (f" -> {names.get(m.target, m.target)}" if m.target else '') + (f" o{m.option}" if m.option >= 0 else '') for m in line)
