"""Positions for the round of the signs (minecraft-9)."""
import os, sys
sys.path.insert(0, os.path.expanduser("~/lab/mc8")); sys.path.insert(0, os.getcwd())
from scene8 import *
def every(w):
    """Night, every state a sign can have: tired, frozen, hurt, fog no, gear, oil, cards lost, a dark square, both players out."""
    me = w.me; foe = 1 - me; w.turn = 4 + me; hand(w, me, "Zombie", "Wall", "Creeper", "Spider", "Skeleton Archer", "Torch"); w.seats[me].mats[:] = [2, 1, 3, 1, 1]; w.seats[foe].mats[:] = [2, 1, 0, 1, 0]
    w.torch[1] = True
    add(w, me, "Zombie", "lane0", tired=True); add(w, foe, "Snow Golem", "lane0"); add(w, me, "Wolf Pack", "lane1").frozen = True; w.pieces[f"x{w.tokens}"].tired = True
    add(w, foe, "Iron Golem", "lane1", hp=3, tired=True); add(w, foe, "Creeper", "lane2"); add(w, me, "Wall", "sq1", hp=2); add(w, me, "Torch", "sq4"); add(w, foe, "Village Watchtower", "sq0"); add(w, foe, "Furnace", "sq2")
    w.seats[me].out = 2; w.seats[foe].out = 1; w.seats[me].oil = 3; w.seats[foe].hp = 11; w.seats[me].hp = 9; wear(w, me, "Iron Sword")
    s = w.seats[me]; s.grave[:] = list(s.library[:3]); s.library = s.library[3:]; t = w.seats[foe]; t.grave[:] = list(t.library[:2]); t.library = t.library[2:]
def everyfog(w):
    every(w); w.fog = w.turn + 2
def sentinel(w):
    """I stand in the cave alone; my Iron Golem, awake, guards from the forest."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); add(w, me, "Iron Golem", "lane0"); add(w, foe, "Zombie", "lane2"); w.seats[me].out = 2
def dreads(w):
    """Their Sleep-Stealer in my base: no Bed wakes me."""
    every(w); me = w.me; foe = 1 - me; add(w, foe, "Sleep-Stealer", "foe5")
def stealer(w):
    """Night, a Sleep-Stealer in my hand."""
    me = w.me; foe = 1 - me; night(w); plain(w, "Sleep-Stealer", "Zombie", "Wall", "Torch", "Goatman's Hex", "TNT Blast"); w.seats[foe].hp = 2; add(w, foe, "Zombie", "lane0"); add(w, me, "Iron Golem", "lane1"); add(w, foe, "Village Guard", "lane1"); add(w, foe, "Wall", "sq1"); w.torch[1] = True; add(w, me, "Creeper", "lane2")
def torchhit(w):
    """By day my Creeper before a torch in the hills, me at home, a Wall of theirs behind."""
    me = w.me; foe = 1 - me; w.turn = 2 + me; plain(w, "Zombie", "Wall", "Spider"); w.torch[0] = w.torch[1] = True; add(w, me, "Zombie", "lane0"); add(w, foe, "Wall", "sq0"); add(w, foe, "Steve's Helper", "lane0", tired=True); add(w, foe, "Beacon", "sq1")
SCENES.update({901: every, 902: everyfog, 903: sentinel, 904: dreads, 905: stealer, 906: torchhit})
if __name__ == "__main__":
    port = int(sys.argv[1]); os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
