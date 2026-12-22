"""A server whose Minecraft matches with seed 9001.. begin from a position made by hand."""
import os, sys
sys.path.insert(0, os.getcwd())
import uvicorn
from src.engine import minecraft_core as C
from src.table.games import minecraft as M

def add(w, seat, name, place, hp=None, tired=False, fresh=False, atk=None):
    w.tokens += 1
    pid = f"x{w.tokens}"
    w.names = {**w.names, pid: name}
    spec = C.card(name)
    m = C.Piece(pid, spec, seat)
    if place.startswith("lane"): m.lane = int(place[4:])
    else:
        m.sq = int(place[-1]); w.grid[1 - seat if place.startswith("foe") else seat][m.sq] = pid
    m.fresh, m.tired = fresh, tired
    if hp: m.hp = hp
    if atk is not None: m.atk = atk
    w.pieces[pid] = m
    return m

def wear(w, seat, name):
    w.tokens += 1; pid = f"x{w.tokens}"; w.names = {**w.names, pid: name}
    w.seats[seat].gear[C.SLOTS.index(C.card(name).slot)] = pid

def hand(w, seat, *names):
    s = w.seats[seat]; pool = list(s.library) + s.hand; got = []
    for n in names:
        c = next((c for c in pool if w.names[c] == n and c not in got), None)
        if c is None:
            w.tokens += 1; c = f"x{w.tokens}"; w.names = {**w.names, c: n}
        got.append(c)
    s.hand = got; s.library = tuple(c for c in pool if c not in got)

def night(w): w.turn = 4 + w.me
def crowd(w):
    me = w.me; foe = 1 - me
    w.seats[me].mats[:] = [4, 4, 4, 3, 2]; w.seats[foe].mats[:] = [2, 1, 3, 5, 1]
    add(w, me, "Compleated Villager", "lane1"); add(w, me, "Phyrexian Walker", "lane1", hp=2)
    add(w, me, "Glissa, the Traitor", "lane0"); add(w, me, "Carnophage", "lane2"); add(w, me, "Sangromancer", "lane2", tired=True)
    add(w, me, "Wall", "sq1"); add(w, me, "Torch", "sq4"); add(w, me, "Phyrexian Arena", "sq6"); add(w, me, "Wall", "sq0")
    add(w, foe, "Village Watchtower", "sq4"); add(w, foe, "Wall", "sq1", hp=2); add(w, foe, "Iron Golem", "lane1"); add(w, foe, "Steve's Helper", "lane0", tired=True)
    add(w, foe, "Furnace", "sq3"); add(w, foe, "Beacon", "sq5"); add(w, foe, "Snow Golem", "lane2"); add(w, foe, "Wolf Pack", "lane2")
    w.seats[foe].oil = 5; w.seats[me].oil = 0; w.seats[foe].hp = 11; w.seats[me].hp = 9
    wear(w, foe, "Iron Sword"); wear(w, me, "Iron Sword")
    hand(w, me, "Glissa, the Traitor", "Sheoldred, the Whispering One", "Atraxa, Grand Unifier", "Disfigure", "Putrefy", "Compleated Steve")
def four(w):
    crowd(w); me = w.me; foe = 1 - me
    add(w, me, "Zombie", "lane1"); add(w, me, "Spider", "lane1")
    add(w, foe, "Zombie", "lane1"); add(w, foe, "Spider", "lane1"); add(w, foe, "Creeper", "lane1")
def fog(w):
    crowd(w); w.fog = w.turn + 1
def fognight(w):
    crowd(w); night(w); w.fog = w.turn + 1
def dark(w):
    crowd(w); night(w); foe = 1 - w.me; add(w, foe, "Zombie", "foe7"); add(w, foe, "The Man from the Fog", "foe2"); w.seats[foe].out = 2
def blood(w):
    crowd(w); C.nightfall(w); w.rush = w.turn
def out(w):
    crowd(w); w.seats[1 - w.me].out = 2; w.seats[w.me].out = None
def blaze(w):
    crowd(w); hand(w, w.me, "Blaze", "Furnace", "Ender Dragon", "Hollowed Villager", "Steve's Helper", "Alex's Scout", "Phantom", "Herobrine")
def three(w):
    crowd(w); hand(w, w.me, "Creeper Ambush", "Zombie", "Spider")
def fourhand(w):
    crowd(w); hand(w, w.me, "Creeper Ambush", "Zombie", "Spider", "Wither Skeleton")
def fivehand(w):
    crowd(w); hand(w, w.me, "Creeper Ambush", "Zombie", "The Old Watcher", "Wither Skeleton", "Skinwalker")
def tenhand(w):
    crowd(w); hand(w, w.me, "Creeper Ambush", "Zombie", "The Old Watcher", "Wither Skeleton", "Skinwalker", "Ender Dragon", "Sheoldred, the Whispering One", "The Man from the Fog", "Furnace", "Herobrine")
def both(w):
    crowd(w); w.seats[0].out = w.seats[1].out = 0
def both2(w):
    crowd(w); w.seats[0].out = w.seats[1].out = 2
def empty(w):
    pass
SCENES = {9001: crowd, 9002: four, 9003: fog, 9004: fognight, 9005: dark, 9006: blood, 9007: out, 9008: blaze, 9011: three, 9012: fourhand, 9013: fivehand, 9014: tenhand, 9015: both, 9016: both2}
was = M.Minecraft.deal
def deal(self, setup):
    d = was(self, setup)
    f = SCENES.get(setup.seed)
    if f:
        w = d.game.world
        w.turn = w.me = setup.you
        for t in w.pieces.values(): t.fresh = False
        f(w)
    return d
M.Minecraft.deal = deal
if __name__ == "__main__":
    port = int(sys.argv[1])
    os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
