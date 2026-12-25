import random, sys
sys.path.insert(0,'/tmp/stone/plant/tree')
from tests.table.minecraft_scene import *
from src.ai.minecraft import bot
from src.engine import minecraft_core as C
for level in ("regular","hard"):
  for who in ("Creeper","Hidden Creeper"):
    for hp in (20,12):
      for theirs in ("Zombie lane1, Zombie lane2","Iron Golem lane0", "Chest sq1", ""):
        for mine in ("","Zombie lane0", "Village Watchtower sq0"):
          for hand in ("","Zombie, Chest"):
            for turn in (DAY,NIGHT):
                if theirs.startswith("Chest") : pass
                s=Scene(mine=", ".join(x for x in (f"{who} foe0",mine) if x),theirs=theirs,hand=hand,their_hp=hp,mats="0w",turn=turn).do("mine 0")
                line=bot.plan(s.w,ME,bot.LEVELS[level],random.Random(0))
                if s.act(f"strike {who} > you") not in line: print(level,who,hp,theirs,"|",mine,"|",hand,turn,line[:5])
  if level=="regular": print("--")
  break
copy=C.World.copy; n=[0]
class Far(Exception): pass
def counted(w):
    n[0]+=1
    if n[0]>=10000: raise Far
    return copy(w)
C.World.copy=counted
bad=[]
for dice in range(30):
    n[0]=0
    s=Scene(hand="Fog Roll", deck=", ".join(["Cave Dweller"] * 9 + ["Zombie"]), their_hp=1, beds=())
    s.w.seats[ME].acted, s.w.seats[ME].mined = True, [True] * 3
    try: bot.Bot(SEATS[ME], "hard", random.Random(dice)).lines(s.w, 3.0, lambda: n[0] / 1000)
    except Far: bad.append(dice)
print("guest red with dice",bad)
