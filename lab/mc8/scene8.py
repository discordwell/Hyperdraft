"""Positions for the phone's eighth round: who stands together in a lane, prices in the hand, the first evening."""
import os, sys
sys.path.insert(0, os.path.expanduser("~/lab/mc-polish")); sys.path.insert(0, os.getcwd())
from scene import *
def pair(w):
    """Two of each side in every lane, both players in the cave, a hand of dear cards."""
    me = w.me; foe = 1 - me; plain(w, "Wither", "Warden", "Atraxa, Grand Unifier", "Glissa, the Traitor", "Zombie"); w.seats[me].mats[:] = [1, 2, 1, 0, 0]
    for n, (a, b, c, d) in enumerate([("Enderman", "Zombie", "Spider", "Ravager"), ("Wolf Pack", "Iron Golem", "Phantom", "Village Guard"), ("Enderman", "Zombie", "Snow Golem", "Skeleton Archer")]):
        add(w, foe, a, f"lane{n}", tired=n == 2); add(w, foe, b, f"lane{n}", tired=n == 2); add(w, me, c, f"lane{n}"); add(w, me, d, f"lane{n}", hp=1)
    w.seats[foe].out = 2; w.seats[me].out = 2
def pairmined(w):
    pair(w); me = w.me; foe = 1 - me; w.seats[foe].mined[2] = True; w.seats[me].mined[2] = True
def pairforest(w):
    pair(w); me = w.me; foe = 1 - me; w.seats[foe].out = w.seats[me].out = 0; w.seats[foe].mined[0] = True; w.seats[me].mined[0] = True
def pairhills(w):
    pair(w); me = w.me; foe = 1 - me; w.seats[foe].out = w.seats[me].out = 1; w.seats[foe].mined[1] = True; w.seats[me].mined[1] = True
def pairhills2(w):
    pair(w); w.seats[0].out = w.seats[1].out = 1
def one(w):
    """One of each in every lane, both players among them."""
    me = w.me; foe = 1 - me; plain(w, "Elder Guardian", "Ender Dragon"); w.seats[me].mats[:] = [1, 2, 1, 1, 1]
    for n, (a, b) in enumerate([("Enderman", "Ravager"), ("Iron Golem", "Wolf Pack"), ("Zombie", "Snow Golem")]): add(w, foe, a, f"lane{n}"); add(w, me, b, f"lane{n}")
    w.seats[foe].out = 2; w.seats[me].out = 2
def onemined(w):
    one(w); me = w.me; foe = 1 - me; w.seats[foe].mined[2] = True; w.seats[me].mined[2] = True
def threes(w):
    pair(w); me = w.me; foe = 1 - me
    for n in range(3): add(w, foe, "Creeper", f"lane{n}"); add(w, me, "Creeper", f"lane{n}")
def threesmined(w):
    threes(w); me = w.me; foe = 1 - me; w.seats[foe].mined[2] = True; w.seats[me].mined[2] = True
def fours(w):
    threes(w); me = w.me; foe = 1 - me
    for n in range(3): add(w, foe, "Zombie", f"lane{n}"); add(w, me, "Zombie", f"lane{n}")
def evening(w):
    """The last turn of the first day."""
    w.turn = 2 + w.me; plain(w, "Wither", "Beacon", "Zombie"); w.seats[w.me].mats[:] = [1, 2, 1, 1, 0]
def eveningwall(w):
    evening(w); add(w, w.me, "Wall", "sq2"); add(w, w.me, "Wall", "sq5")
def eveningfull(w):
    eveningwall(w); add(w, w.me, "Wall", "sq0"); add(w, w.me, "Wall", "sq6")
def morning2(w):
    evening(w); w.turn = 8 + w.me
def seven8(w):
    evening(w); hand(w, w.me, "Farm Plot", "Wolf Pack", "Beacon", "Snow Golem", "Elder Guardian", "Village Watchtower", "Crafting Table")
def two8(w):
    evening(w); hand(w, w.me, "Atraxa, Grand Unifier", "Warden")
def critic(w):
    """The critic's v1: turn 6, night, Enderman and Zombie tired with their hero, a Wither of theirs in my base."""
    me = w.me; foe = 1 - me; w.turn = 4 + me; hand(w, me, "Farm Plot", "Wolf Pack", "Beacon", "Snow Golem", "Furnace", "Village Watchtower", "Crafting Table"); w.seats[me].mats[:] = [0, 0, 0, 0, 0]; w.seats[foe].mats[:] = [0, 0, 0, 1, 1]; w.seats[me].hp = 10
    w.torch[0] = w.torch[2] = True; add(w, me, "Alex's Scout", "lane0", hp=1); add(w, me, "Farm Plot", "sq3"); add(w, me, "Chest", "sq1"); C.bed(w, me).hp = 2; add(w, foe, "Wither", "foe2")
    add(w, foe, "Enderman", "lane2", tired=True); add(w, foe, "Zombie", "lane2", tired=True); w.seats[foe].out = 2; w.seats[foe].mined[2] = True
SCENES.update({801: pair, 802: pairmined, 803: pairforest, 804: pairhills, 805: pairhills2, 806: one, 807: onemined, 808: threes, 809: threesmined, 810: fours, 811: evening, 812: eveningwall, 813: eveningfull, 814: morning2, 815: seven8, 816: two8, 817: critic})
if __name__ == "__main__":
    port = int(sys.argv[1]); os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
