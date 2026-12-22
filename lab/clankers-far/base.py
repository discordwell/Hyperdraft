"""Shared by the scripts here: which build runs (LAB=name), and positions written down and stood up again."""
import sys, os, pickle, base64, random, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'cc', os.environ.get('LAB', 'old')))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from src.ai.clankers.port import parse, position
from src.table.patience import Patience
RF = ("id", "dmg", "plus", "extra", "turn", "hits", "ready", "fresh", "quick", "stuck", "used")
PF = ("id", "dmg", "plus", "extra", "used")
SF = ("life", "compute", "hand", "lib", "spent", "programs", "built", "welded", "bonus")
def _p(p): return [p.card.name, *[getattr(p, f) for f in PF]]
def _r(r): return [r.card.name, *[getattr(r, f) for f in RF], [_p(p) for p in r.parts]]
def down(s):
    """A position as plain data."""
    return dict(seats=[dict(core=q.core.name, **{f: (list(getattr(q, f)) if isinstance(getattr(q, f), list) else getattr(q, f)) for f in SF}, floor=[_r(r) for r in q.floor],
                            machines=[_p(m) for m in q.machines], known=sorted(q.known)) for q in s.seats],
                names={k: v.name for k, v in s.names.items()}, yard=[_p(p) for p in s.yard], turn=s.turn, active=s.active, phase=s.phase, sent=list(s.sent),
                blocks=dict(s.blocks), fought=s.fought, asks=[list(a) for a in s.asks], next_id=s.next_id, seen=list(s.seen), winner=s.winner, cause=s.cause)
def _up(d):
    p = C.Piece(d[1], C.card(d[0]))
    for f, v in zip(PF[1:], d[2:]): setattr(p, f, v)
    return p
def _ur(d):
    r = C.Robot(d[1], C.card(d[0]))
    for f, v in zip(RF[1:], d[2:]): setattr(r, f, v)
    r.parts = [_up(p) for p in d[-1]]
    return r
def up(d):
    s = C.State(); s.log = None
    for q in d['seats']:
        t = C.Seat(C.card(q['core']))
        for f in SF: setattr(t, f, list(q[f]) if isinstance(q[f], list) else q[f])
        t.floor = [_ur(r) for r in q['floor']]; t.machines = [_up(m) for m in q['machines']]; t.known = frozenset(q['known'])
        s.seats.append(t)
    s.names = {k: C.card(v) for k, v in d['names'].items()}
    s.yard = [_up(p) for p in d['yard']]
    for f in ('turn', 'active', 'phase', 'fought', 'next_id', 'winner', 'cause'): setattr(s, f, d[f])
    s.sent, s.blocks, s.seen = list(d['sent']), dict(d['blocks']), list(d['seen'])
    s.asks = [C.Ask(a[0], a[1], a[2], tuple(a[3])) for a in d['asks']]
    return s
def show(s):
    out = []
    for i in (0, 1):
        q = s.seats[i]; ps = C.powers(s, i)
        out.append(f"   {C.SEATS[i]} {q.core.name:10} life {q.life:3} compute {q.compute} hand {len(q.hand)} | " + '; '.join(
            f"{C.name_of(s, r)} {p}/{C.body(r)}{'' if r.ready else ' (ex)'}{'*' if r.fresh else ''}{' STUCK' if r.stuck else ''}[{', '.join(f'{x.card.name} {x.card.power + x.plus}/{x.body}' for x in r.parts)}]"
            for r, p in zip(q.floor, ps)) + (' + ' + ', '.join(m.card.name for m in q.machines) if q.machines else ''))
    if s.yard: out.append('   yard: ' + ', '.join(p.card.name for p in s.yard))
    return '\n'.join(out)
