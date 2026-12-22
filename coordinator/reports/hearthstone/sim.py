"""sim.py: many matches of the core, bots on both sides, no table. import this."""
import sys,random,time,gc
sys.path.insert(0,'~/wt/hearthstone')
from src.engine.hearthstone_core import *
from src.cards.hearth.decks import deck, CLASSES
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.port import redeal
FAST=B.Level(width=5,nodes=150,finals=3,worlds=1,answer=30,ceiling=9)
def play(a,b,seed,bots,first=None,cap=120,watch=None):
    g=new_game((deck(a),deck(b)),seed,first); n=0
    while not g.over and g.turn<cap:
        mv=bots[g.seat].move(g)
        if watch: watch(g,mv)
        g.do(mv); g.blind=False; n+=1
        if n>3000: raise RuntimeError('endless')
    return g
