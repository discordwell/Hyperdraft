import sys, os, random, time, json, traceback
sys.dont_write_bytecode = True
ROOT = os.environ.get("ROOT", "~/wt/server-look")
sys.path.insert(0, ROOT)
import tempfile
os.environ.setdefault("HYPERDRAFT_TABLE_DIR", "~/lab/look20/store")
from src.table.match import Match
from src.table.game import Setup, table_game
from src.table.guest import Seat, Guest
from src.table import telling, thinking
from src.ai.depths import think as T
from src.ai.depths.port import PORT, SIDE, move_id
from src.engine import depths_core as C
G = table_game("depths")
DECKS = [d.id for d in G.decks()]
def match(a, b, seed, guest=0, you=1):
    m = Match("x%d" % seed, Setup("depths", (a, b), you, "regular", seed, {}, guest))
    return m
def quick(m, r, eps=0.3):
    """one move for whoever is to move: random or quick"""
    seat = m.mover
    legal = [a for a in m.legal(seat) if not a.disabled_reason]
    if r.random() < eps:
        a = r.choice([x for x in legal if x.kind != "end"] or legal)
    else:
        w = m.game.sea.copy(); mv = T.quick_move(w); i = move_id(mv)
        a = next((x for x in legal if x.id == i), legal[-1])
    return m.act(a.id, seat)
