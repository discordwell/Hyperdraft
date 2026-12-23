"""A server on which a Minecraft match starts from a position made by hand, by its seed. Test only. dev.py and the scenes of the builders before are beside it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.getcwd())
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"
from dev import *
import dev
def plain(w, *names):
    me = w.me; w.seats[me].mats[:] = [4, 4, 4, 3, 2]; w.seats[1 - me].mats[:] = [2, 1, 3, 2, 1]; hand(w, me, *names)
def kill(w):
    """Three of theirs in the hills, my Iron Golem and a Wolf Pack before them: the one in the middle falls and the others close up."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall", "Creeper", "Iron Golem", "Blaze")
    add(w, me, "Iron Golem", "lane1"); add(w, me, "Wolf Pack", "lane1"); add(w, me, "Skeleton Archer", "lane0"); add(w, me, "Creeper", "lane2")
    add(w, foe, "Zombie", "lane1"); add(w, foe, "Village Guard", "lane1"); add(w, foe, "Spider", "lane1"); add(w, foe, "Zombie", "lane0"); add(w, foe, "Iron Golem", "lane2")
def theirs(w):
    """Their turn next: big ones of theirs, small ones of mine, and me at five."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); w.seats[me].hp = 9; w.seats[foe].hp = 9
    add(w, me, "Zombie", "lane1"); add(w, me, "Village Guard", "lane1"); add(w, me, "Spider", "lane1"); add(w, me, "Wall", "sq0")
    add(w, foe, "Iron Golem", "lane1"); add(w, foe, "Ravager", "lane0"); add(w, foe, "Wolf Pack", "lane2"); add(w, foe, "Skeleton Archer", "lane1")
def last(w):
    """My Iron Golem before an open lane, them at three without a Bed."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); add(w, me, "Iron Golem", "lane0"); add(w, me, "Wolf Pack", "lane1"); w.seats[foe].hp = 4
    b = C.bed(w, foe); w.grid[foe][b.sq] = None; del w.pieces[b.id]
def lost(w):
    """Me at two without a Bed, their Iron Golem and more before an open lane."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); add(w, foe, "Iron Golem", "lane0"); add(w, foe, "Wolf Pack", "lane1"); w.seats[me].hp = 2
    b = C.bed(w, me); w.grid[me][b.sq] = None; del w.pieces[b.id]
def wakes(w):
    last(w); foe = 1 - w.me; add(w, foe, "Bed", "sq7") if C.bed(w, foe) is None else None
def bedless(w):
    kill(w); foe = 1 - w.me; b = C.bed(w, foe); b.hp = 2
def dusk(w):
    """The last turn of a day: the night falls soon after it."""
    w.turn = 2 + w.me; me = w.me; foe = 1 - me; plain(w, "Zombie", "Torch"); w.seats[foe].mats[:] = [0, 0, 0, 0, 0]; hand(w, foe)
    add(w, me, "Zombie", "lane0"); add(w, me, "Village Guard", "lane1"); add(w, foe, "Creeper", "lane2"); add(w, foe, "Wolf Pack", "lane1"); add(w, me, "Torch", "sq4"); add(w, foe, "Torch", "sq4")
def dawn(w):
    """The last turn of a night: what cannot stand the day burns."""
    dusk(w); me = w.me; foe = 1 - me; w.turn = 6 + me; add(w, foe, "Zombie", "lane0"); add(w, foe, "Skeleton Archer", "lane0")
def booms(w):
    """My Creeper before three of theirs, a TNT Blast in the hand, a Wall of theirs."""
    me = w.me; foe = 1 - me; plain(w, "TNT Blast", "Zombie"); add(w, me, "Creeper", "lane1"); add(w, me, "Iron Golem", "lane1")
    add(w, foe, "Zombie", "lane1"); add(w, foe, "Village Guard", "lane1"); add(w, foe, "Spider", "lane1"); add(w, foe, "Wall", "sq0")
def burns(w):
    """The last turn of a night, with little for them to do: the day comes and monsters stand in it."""
    me = w.me; foe = 1 - me; w.turn = 6 + me; plain(w, "Zombie", "Torch"); w.seats[foe].mats[:] = [0, 0, 0, 0, 0]; hand(w, foe)
    add(w, me, "Zombie", "lane0"); add(w, me, "Village Guard", "lane1"); add(w, foe, "Zombie", "lane1", tired=True); add(w, foe, "Skeleton Archer", "lane1", tired=True); w.seats[foe].out = 2
def torch(w):
    """My Creeper before a torch in the cave, a Zombie of theirs behind it."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); add(w, me, "Creeper", "lane2"); w.torch[2] = True; add(w, me, "Village Guard", "lane1"); add(w, foe, "Zombie", "lane1")
def warden(w):
    """Night, a Warden in the hand and somebody of both in every lane."""
    me = w.me; foe = 1 - me; night(w); plain(w, "Warden", "Zombie", "Wall"); add(w, me, "Iron Golem", "lane0"); add(w, foe, "Zombie", "lane0"); add(w, foe, "Village Guard", "lane1"); add(w, foe, "Iron Golem", "lane2"); add(w, foe, "Spider", "lane1")
def warden2(w):
    """Night, a Warden in their hand and somebody of both in every lane."""
    warden(w); me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); w.seats[foe].mats[:] = [0, 0, 2, 1, 1]; hand(w, foe, "Warden")
def dim(w):
    """Night: the darkest there are in every lane of both, no torch, dark cards in the hand."""
    me = w.me; foe = 1 - me; night(w); plain(w, "Enderman", "Warden", "Ender Dragon", "Shadow Crawler", "Zombie"); w.torch = [False] * 3
    add(w, me, "Enderman", "lane0"); add(w, me, "Zombie", "lane1"); add(w, me, "Wither Skeleton", "lane2"); add(w, me, "Spider", "lane2")
    add(w, foe, "Warden", "lane0"); add(w, foe, "Creeper", "lane1"); add(w, foe, "Enderman", "lane1"); add(w, foe, "Ender Dragon", "lane2"); add(w, foe, "Shadow Crawler", "foe7"); add(w, foe, "Enderman", "foe2")
def dragon2(w):
    """Night, an Ender Dragon in their hand, blocks in my base."""
    warden2(w); me = w.me; foe = 1 - me; w.seats[foe].mats[:] = [0, 0, 0, 1, 3]; hand(w, foe, "Ender Dragon"); add(w, me, "Wall", "sq0"); add(w, me, "Torch", "sq4"); add(w, me, "Furnace", "sq2")
def seven(w):
    dim(w); hand(w, w.me, "Enderman", "Warden", "Ender Dragon", "Shadow Crawler", "Zombie", "Iron Golem", "Torch")
def lastme(w):
    """I strike last myself, with a sword and in armour; others stand in the forest, it is night."""
    me = w.me; foe = 1 - me; night(w); plain(w, "Zombie", "Wall"); add(w, me, "Iron Golem", "lane0", tired=True); add(w, me, "Wolf Pack", "lane0", tired=True); add(w, foe, "Enderman", "lane0", tired=True); add(w, foe, "Zombie", "lane2", tired=True); w.seats[foe].hp = 1
    wear(w, me, "Diamond Sword"); wear(w, me, "Diamond Armor")
    b = C.bed(w, foe); w.grid[foe][b.sq] = None; del w.pieces[b.id]
def bedmine(w):
    """My Bed at two, their Ender Dragon before an open lane, somebody of both in every lane and in my base."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall", "Creeper", "Iron Golem", "Blaze"); w.seats[foe].mats[:] = [0, 0, 0, 0, 0]; hand(w, foe)
    add(w, foe, "Iron Golem", "lane1"); add(w, me, "Zombie", "lane0"); add(w, me, "Village Guard", "lane0"); add(w, me, "Skeleton Archer", "lane2"); add(w, me, "Wall", "sq0")
    add(w, foe, "Zombie", "lane0"); add(w, foe, "Wolf Pack", "lane2"); C.bed(w, me).hp = 2; w.seats[me].hp = 14
def bedtheirs(w):
    """Their Bed at four, my Iron Golem before an open lane."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall", "Creeper", "Iron Golem", "Blaze"); w.seats[foe].mats[:] = [0, 0, 0, 0, 0]; hand(w, foe)
    add(w, me, "Iron Golem", "lane1"); add(w, me, "Zombie", "lane0"); add(w, me, "Skeleton Archer", "lane2"); add(w, foe, "Zombie", "lane0"); add(w, foe, "Village Guard", "lane0"); add(w, foe, "Wolf Pack", "lane2"); add(w, foe, "Torch", "sq4"); C.bed(w, foe).hp = 4
def bedfew(w):
    """Me at three with a Bed, their Iron Golem before the lane I stand in: I fall and wake, and the Bed is gone."""
    me = w.me; foe = 1 - me; plain(w, "Zombie", "Wall"); add(w, foe, "Iron Golem", "lane1"); add(w, foe, "Wolf Pack", "lane0"); add(w, me, "Zombie", "lane0"); w.seats[me].hp = 3; w.seats[me].out = 1; add(w, me, "Wall", "sq1"); add(w, me, "Wall", "sq4"); w.seats[foe].mats[:] = [0, 0, 0, 0, 0]; hand(w, foe)
def torches(w):
    """The day before the night, wood for torches on their side and nothing in their hand."""
    me = w.me; foe = 1 - me; w.turn = 2 + me; plain(w, "Zombie", "Wall"); add(w, me, "Zombie", "lane0"); add(w, foe, "Wolf Pack", "lane0", tired=True); w.seats[foe].mats[:] = [4, 0, 0, 0, 0]; hand(w, foe)
SCENES.clear(); SCENES.update({124: bedmine, 125: bedtheirs, 126: bedfew, 127: torches, 123: lastme, 120: dim, 121: dragon2, 122: seven, 113: warden2, 111: torch, 112: warden, 110: burns, 109: booms, 107: dusk, 108: dawn, 105: wakes, 106: bedless, 101: kill, 102: theirs, 103: last, 104: lost, 9001: crowd, 9002: four, 9003: fog, 9005: dark, 9006: blood, 9008: blaze, 9014: tenhand, 9021: full})
if __name__ == "__main__":
    port = int(sys.argv[1]); os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
