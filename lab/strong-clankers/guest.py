"""A guest's match in one process, no model: opens it, plays Hard on the other side; helpers for looking at what think says."""
import sys, random, time; sys.path.insert(0, '.')
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table import thinking, telling
from src.table.guest import Seat, Guest
from src.engine import clankers_core as C
def open_(deck, foe, seed, against='hard'):
    m = Match("1"*16, Setup("clankers", (deck, foe), None, against, seed, {}, 0))
    m.guest_ = Guest("CODE-0000"); chair = Seat(m, m.guest_); return m, chair
def bots(m):
    while m.ended is None and m.bot_to_move:
        step(m)
def step(m):
    from inspect import signature
    s = m.mover; bot = m.bots[s]; m.patience.begin() if hasattr(m.patience, 'begin') else None
    d = m.rules.port.decision(m.game); mv = bot.decide(m.game, d, m.rules.port); r = m.act(mv.id, s) ; assert r is None, r
