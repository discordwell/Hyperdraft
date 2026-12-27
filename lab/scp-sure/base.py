"""Shared by the lab: the tree under test (TREE=/path, else the worktree), Hard at the table's clock counted in CPU time (SLOW=how many times faster this Python is than the site's)."""
import os, sys, time, random, math
TREE = os.environ.get('TREE', '~/wt/scp'); sys.path.insert(0, TREE)
from src.ai.scp import bot as B, quick, value
from src.ai.scp.port import SEATS, PORT, Game, redeal
from src.ai.scp.registry import pairings
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES, MONSTER, OFFICE, TARGET, Site
from src.table.patience import SECONDS
FASTER = float(os.environ.get('FASTER', 1))
class Clock:
    """src.table.patience.Patience in CPU seconds, so that a crowded machine takes nothing from the bot"""
    def __init__(self, level): self.seconds = SECONDS.get(level, SECONDS['hard']); self.begin()
    def begin(self): self.since = time.process_time()
    def __call__(self): return self.seconds * math.expm1(min((time.process_time() - self.since) * FASTER / self.seconds, 99.0))
def deal(k):
    P = pairings(); g, t = P[k % len(P)]; a, b = DECKS[g], DECKS[t]
    return C.deal((a.boss, list(a.cards)), (b.boss, list(b.cards)), 5_000_000 + k, FRONT), g, t
def bot(seat, spec, seed):
    level, _, ch = spec.partition(':'); more = {}
    for kv in filter(None, ch.split(',')):
        k, v = kv.split('=')
        if k == 'ahead': more[k] = (int(v), int(v)); continue
        more[k] = type(getattr(B.LEVELS[level], k))(float(v))
    b = B.Bot(SEATS[seat], level, random.Random(seed), **more); b.clock = Clock(level); return b
PLAIN = ('half','rng','turn','seat','acts','money','score','hand','deck','gone','won','table','watch','asks','flags','over')
def down(s):
    """a position as plain data"""
    d = {k: getattr(s, k) for k in PLAIN}; d = {k: ([list(x) if isinstance(x, list) else x for x in v] if isinstance(v, list) else dict(v) if isinstance(v, dict) else v) for k, v in d.items()}
    d['cards'] = [c.key for c in s.cards]; d['plus'] = dict(s.plus)
    for k in ('shut', 'marks', 'seen', 'once'): d[k] = set(getattr(s, k))
    d['cells'] = [(c.card, c.heat, list(c.doors), c.laid, c.moved) for c in s.cells]
    r = s.run; d['run'] = None if r is None else {k: (list(getattr(r, k)) if k in ('path', 'passed_by') else getattr(r, k)) for k in RUN}
    return d
RUN = ('place','path','at','heat','met','purse','passed_by','trapped','dark','called','asked')
def up(d, cls=Site):
    s = cls.__new__(cls)
    for k in PLAIN: v = d[k]; setattr(s, k, [list(x) if isinstance(x, list) else x for x in v] if isinstance(v, list) else dict(v) if isinstance(v, dict) else v)
    s.cards = tuple(C.BOOK[k] for k in d['cards']); s.plus = dict(d['plus']); s.log = None
    for k in ('shut', 'marks', 'seen', 'once'): setattr(s, k, set(d[k]))
    s.cells = [C.Cell(c, h, list(o), l, m) for c, h, o, l, m in d['cells']]
    s.run = None
    if d['run']:
        r = C.Run(d['run']['place'], list(d['run']['path']))
        for k in RUN: v = d['run'][k]; setattr(r, k, list(v) if isinstance(v, list) else v)
        s.run = r
    return s
def move(b, s):
    """what the bot does here, as the rules' own move"""
    return b.move(s) if hasattr(b, 'move') else B.think(s, SEATS.index(b.seat), b.rng, b.budget, b.clock)[0]
