import sys; sys.path.insert(0, "/tmp/mcm")
from dev import *
import dev
def plain(w, *names):
    me = w.me; w.seats[me].mats[:] = [4, 4, 4, 3, 2]; w.seats[1 - me].mats[:] = [2, 1, 3, 2, 1]; hand(w, me, *names)
def sentry(w):
    """Their Shulker Sentry before my Iron Golem, and one of mine that has a small one before it."""
    me = w.me; foe = 1 - me; plain(w, "Farm Plot", "Chest")
    add(w, me, "Iron Golem", "lane0"); add(w, me, "Village Guard", "lane0"); add(w, foe, "Shulker Sentry", "lane0"); add(w, foe, "Shulker Sentry", "lane1"); add(w, me, "Wolf Pack", "lane1")
def bedlow(w):
    me = w.me; foe = 1 - me; plain(w, "Farm Plot", "Chest"); add(w, me, "Iron Golem", "lane1"); C.bed(w, foe).hp = 1; add(w, foe, "Furnace", "sq4", hp=2); w.seats[foe].hp = 18
def bedwake(w):
    me = w.me; foe = 1 - me; plain(w, "Farm Plot", "Chest"); add(w, me, "Iron Golem", "lane0"); w.seats[foe].hp = 3
def low(w):
    """Night: their Enderman and more inside my base, my Wither Skeleton in the hills."""
    me = w.me; foe = 1 - me; night(w); plain(w, "The Old Watcher", "Ratman", "Skinwalker", "Fog Roll", "Goatman's Hex")
    add(w, me, "Wither Skeleton", "lane1"); add(w, me, "Hollowed Villager", "lane2"); add(w, me, "Whispering Wraith", "lane0")
    for q in (0, 1, 2, 4, 5): add(w, foe, "Enderman", f"foe{q}")
    add(w, foe, "Glissa, the Traitor", "foe8"); add(w, foe, "Zombie Child", "lane2")
def soul(w):
    """By day a torch in every lane, their guard before each, a hand of monsters with a Lost Soul."""
    me = w.me; foe = 1 - me; w.torch = [False, True, True]; plain(w, "Lost Soul", "Ratman", "Whispering Wraith", "Sleep-Stealer", "Herobrine")
    add(w, foe, "Spider", "lane2"); add(w, foe, "Zombie", "lane1")
def helper(w):
    me = w.me; plain(w, "Farm Plot", "Chest"); add(w, me, "Iron Golem", "lane0"); add(w, me, "Steve's Helper", "lane0"); add(w, 1 - me, "Zombie", "lane0")
dev.SCENES.update({9106: helper, 9101: sentry, 9102: bedlow, 9103: bedwake, 9104: low, 9105: soul})
if __name__ == "__main__":
    port = int(sys.argv[1]); os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{port}"
    import src.server.main as S
    uvicorn.run(S.socket_app, host="127.0.0.1", port=port, log_level="warning")
