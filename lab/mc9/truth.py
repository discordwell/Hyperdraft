import os, sys
sys.path.insert(0, os.path.expanduser("~/lab/mc9")); sys.path.insert(0, os.getcwd())
from scene9 import *
def world():
    from src.cards.minecraft.world import DECKS
    return C.new_world((DECKS["builder"], DECKS["raider"]), 5)
w = world(); w.turn = 2; sentinel(w); me = w.me
print("golem in the forest, I stand in the cave: they may aim at", C.lane_targets(w, 1 - me, 2), "| page says struck:", not any(m.owner == me and m.lane == 2 and not m.tired for m in w.pieces.values()))
w = world(); night(w); me = w.me; foe = 1 - me; add(w, foe, "Sleep-Stealer", "foe5"); w.seats[me].hp = 0; C._settle(w)
print("Sleep-Stealer in my base, I fall: over", w.over, w.cause, "Bed stands", C.bed(w, me) is not None)
w = world(); night(w); me = w.me; w.torch = [False]*3; add(w, me, "The Man from the Fog", "lane2"); w.seats[me].out = 2
print("hidden guard:", C.lane_targets(w, 1 - me, 2))
