"""Positions for the critic's first ten minutes (minecraft-10)."""
import os, sys
sys.path.insert(0, os.path.expanduser("~/lab/mc8")); sys.path.insert(0, os.getcwd())
from scene8 import *
def reach(w):
    """By day. My Creeper in the forest, my Wolf Pack in the hills, my Zombie in the cave; they stand out in the cave behind nobody, a Wall in the forest column, a guard in the hills."""
    me = w.me; foe = 1 - me; w.turn = 2 + me; plain(w, "Zombie", "Wall", "Spider"); w.torch[2] = True
    add(w, me, "Creeper", "lane0"); add(w, me, "Wolf Pack", "lane1"); add(w, foe, "Wall", "sq0"); add(w, foe, "Furnace", "sq3"); add(w, foe, "Village Guard", "lane1"); add(w, foe, "Steve's Helper", "lane1", tired=True)
    w.seats[foe].out = 2
def athome(w):
    """They stand at home, the hills open; my Spider in the hills, my Creeper in the forest with a Wall before it, my Enderman inside their base."""
    me = w.me; foe = 1 - me; w.turn = 2 + me; plain(w, "Zombie", "Wall", "Spider"); add(w, me, "Spider", "lane1"); add(w, me, "Creeper", "lane0"); add(w, foe, "Wall", "sq0"); add(w, foe, "Beacon", "sq2"); add(w, me, "Enderman", "foe5"); add(w, foe, "Furnace", "sq8")
def crowds(w):
    """Threes in the forest, fours in the hills, four and the player in the cave; some tired, one frozen, one of 10."""
    me = w.me; foe = 1 - me; w.turn = 2 + me; plain(w, "Zombie", "Wall", "Spider")
    for side in (me, foe):
        for name, t in (("Zombie", True), ("Wolf Pack", False), ("Creeper", False)): add(w, side, name, "lane0", tired=t)
        for name, t in (("Enderman", False), ("Iron Golem", True), ("Spider", False), ("Zombie", True)): add(w, side, name, "lane1", tired=t)
        add(w, side, "Ravager", "lane2"); w.pieces[f"x{w.tokens}"].frozen = w.pieces[f"x{w.tokens}"].tired = True
        for name, t in (("Zombie Child", False), ("Warden", False), ("Phantom", True)): add(w, side, name, "lane2", tired=t)
        w.seats[side].out = 2
def bright(w):
    """The cave lit behind a guard; a Zombie that can be paid, and nowhere dark."""
    me = w.me; foe = 1 - me; w.turn = 0 + me; plain(w, "Zombie", "Wall", "Spider"); w.torch[2] = True; add(w, foe, "Alex's Scout", "lane2")
def brights(w):
    """The same with nobody before the torch."""
    me = w.me; foe = 1 - me; w.turn = 0 + me; plain(w, "Zombie", "Wall", "Spider"); w.torch[2] = True
SCENES.update({1001: reach, 1002: athome, 1003: crowds, 1004: bright, 1005: brights})
if __name__ == "__main__":
    port = int(sys.argv[1]); os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
