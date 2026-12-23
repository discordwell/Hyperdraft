"""Clankers for cloud.py with Foundryman at 3 and body 7 throughout: only Bulwark's numbers are drawn."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clankers as G
from clankers import DECKS, IN, OUT
FIX = {"Foundryman's cost": 3, "Foundryman's body": 7}
NUMBERS = {k: v for k, v in G.NUMBERS.items() if G.PLAIN[v[0]].deck == 'bulwark'} if hasattr(G.PLAIN['Embankment'], 'deck') else {
    k: v for k, v in G.NUMBERS.items() if v[0] in DECKS['bulwark'] and v[0] not in DECKS['forge']}


def play(seed, lists, numbers, first, how): return G.play(seed, lists, {**FIX, **numbers}, first, how)
